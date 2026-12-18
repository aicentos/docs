'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchOverview,
  fetchStatusSnapshot,
  pollIntervalMs,
  type HistoryPoint,
  type StatusSnapshot,
} from '@/lib/status';

/** 失败时的最大退避间隔（毫秒）：5 分钟 */
const MAX_BACKOFF_MS = 5 * 60 * 1000;
/** 轮询间隔缺省值（毫秒）：服务端 settings 尚未返回时先用 300 秒 */
const DEFAULT_INTERVAL_MS = 300_000;

/** 一次取数覆盖的时间窗：与 /api/model 的 7 天窗口一致，切 24h 时在前端裁剪 */
const OVERVIEW_HOURS = 168;
const OVERVIEW_POINTS = 300;

export type StatusOverviewState = {
  snapshot: StatusSnapshot | null;
  histories: Record<string, HistoryPoint[]>;
  error: string | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

/**
 * 状态页统一取数：单次 /api/overview 拿到快照 + 各模型历史点，
 * 替代原先「/api/status + 每模型 /api/model/{model}」的扇出。
 *
 * 轮询策略对齐 keepalive 自家前端：
 * - 间隔取 min(服务端检测间隔, 300s)，不再固定 60 秒；
 * - 连续失败时按 2 倍退避，上限 5 分钟，成功后归零；
 * - 切回前台（visibilitychange）立即刷新一次；
 * - 组件卸载时 abort 在途请求，避免对已卸载组件 setState。
 *
 * 不做「last_run 前进就快速回源」：keepalive 一轮检测结束才写入 last_run，
 * 基准间隔已是 5 分钟，额外回源换来的新鲜度有限，而每次 /api/overview
 * 都要传输 227 模型 × 300 点的历史，属于净增的大响应开销。
 *
 * @param initial          构建时快照，作为首屏内容避免空白
 * @param initialHistories 构建时历史点，服务端已下发的模型可直接用于首屏
 */
export function useStatusOverview(
  initial?: StatusSnapshot | null,
  initialHistories?: Record<string, HistoryPoint[]> | null,
): StatusOverviewState {
  const [snapshot, setSnapshot] = useState<StatusSnapshot | null>(initial ?? null);
  const [histories, setHistories] = useState<Record<string, HistoryPoint[]>>(
    initialHistories ?? {},
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);
  // 连续失败次数，用于指数退避
  const failuresRef = useRef(0);
  // 下次调度用的基准间隔，由最近一次成功响应推导
  const baseIntervalRef = useRef<number>(DEFAULT_INTERVAL_MS);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /** 取一次数：成功则更新快照与历史点，失败则进退避计数 */
  const load = useCallback(async (): Promise<void> => {
    // 同一时刻只保留最新一次在途请求
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await fetchOverview(
        OVERVIEW_HOURS,
        OVERVIEW_POINTS,
        15_000,
        controller.signal,
        /* noStore */ true,
      );
      // 已卸载或已被更新的请求取代，丢弃本次结果
      if (cancelledRef.current || controller.signal.aborted) return;

      baseIntervalRef.current = pollIntervalMs(data.snapshot);
      failuresRef.current = 0;

      setSnapshot(data.snapshot);
      setHistories(data.histories);
      setError(null);
    } catch (e) {
      if (cancelledRef.current || controller.signal.aborted) return;
      // 主动 abort（组件卸载 / 请求被取代）不算失败，不进退避
      if (e instanceof DOMException && e.name === 'AbortError') return;
      failuresRef.current += 1;
      setError(e instanceof Error ? e.message : '获取状态失败');
    } finally {
      if (!cancelledRef.current) setLoading(false);
    }
  }, []);

  /** 取数 + 排下一次的单轮循环 */
  const runCycle = useCallback(async () => {
    if (cancelledRef.current) return;

    // 页面不可见时跳过本次请求，只按基准间隔推迟
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      clearTimer();
      timerRef.current = setTimeout(() => void runCycle(), baseIntervalRef.current);
      return;
    }

    await load();
    if (cancelledRef.current) return;

    // 失败时按 2 倍指数退避（上限 5 分钟）；成功则回到基准间隔
    const delay = Math.min(baseIntervalRef.current * 2 ** failuresRef.current, MAX_BACKOFF_MS);

    clearTimer();
    timerRef.current = setTimeout(() => void runCycle(), delay);
  }, [clearTimer, load]);

  useEffect(() => {
    cancelledRef.current = false;
    void runCycle();

    const onVisible = () => {
      // 切回前台时立即刷新一次，不等下一个间隔
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !cancelledRef.current) {
        void load();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisible);
    }

    return () => {
      cancelledRef.current = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisible);
      }
      clearTimer();
      abortRef.current?.abort();
    };
  }, [clearTimer, load, runCycle]);

  const refresh = useCallback(async () => {
    setLoading(true);
    failuresRef.current = 0;
    clearTimer();
    await load();
    if (!cancelledRef.current) {
      clearTimer();
      timerRef.current = setTimeout(() => void runCycle(), baseIntervalRef.current);
    }
  }, [clearTimer, load, runCycle]);

  return { snapshot, histories, error, loading, refresh };
}

/** 实时状态轮询（仅快照，不含历史点）。保留给不需要历史的调用方。 */
export function useStatusSnapshot(pollMs = 60_000) {
  const [snapshot, setSnapshot] = useState<StatusSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await fetchStatusSnapshot();
      setSnapshot(next);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '获取状态失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const tick = async () => {
      if (cancelled) return;
      // 页面不可见时跳过本次请求，省流量也避免无谓唤醒
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        await load();
      }
      if (!cancelled) timerRef.current = setTimeout(tick, pollMs);
    };

    void tick();

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [load, pollMs]);

  const refresh = useCallback(() => {
    setLoading(true);
    return load();
  }, [load]);

  return { snapshot, error, loading, refresh };
}
