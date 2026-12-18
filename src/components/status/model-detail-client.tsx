'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from '@/components/app-link';
import { CircleAlert, Loader2 } from 'lucide-react';
import {
  fetchModelDetail,
  type ModelDetail,
  type StatusModel,
  HISTORY_WINDOWS,
  type HistoryWindowKey,
  sliceHistory,
  historySpanHours,
} from '@/lib/status';
import { ModelTabs } from './model-tabs';
import { OverviewPanel } from './model-panels/overview-panel';
import { PerfPanel } from './model-panels/perf-panel';
import { ApiPanel } from './model-panels/api-panel';
import { useUrlState } from './use-url-state';

/**
 * 模型详情页的取数外壳。
 *
 * 服务端下发的 model 用于首屏立即渲染状态；detail（历史 / SLA / 定价 / 端点）
 * 在客户端挂载后拉取一次（/api/model/{model} 单请求含全部数据）。
 *
 * 时间窗序列化到 ?window=，由上游列表带进来，保证「外层选什么维度，
 * 点进详情就是什么维度」。
 */
export function ModelDetailClient({ model }: { model: StatusModel }) {
  const [detail, setDetail] = useState<ModelDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [winState, updateWinState] = useUrlState<{ window: string }>(
    { window: '7d' },
    {
      window: {
        serialize: (v) => (v === '7d' ? null : v),
        parse: (raw) => (raw && HISTORY_WINDOWS.some((w) => w.key === raw) ? raw : undefined),
      },
    },
  );
  const windowKey = winState.window as HistoryWindowKey;
  const setWindowKey = useCallback(
    (next: HistoryWindowKey) => updateWinState({ window: next }),
    [updateWinState],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDetail(await fetchModelDetail(model.model));
    } catch (e) {
      setError(e instanceof Error ? e.message : '获取模型详情失败');
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [model.model]);

  useEffect(() => {
    void load();
  }, [load]);

  const windowHours = HISTORY_WINDOWS.find((w) => w.key === windowKey)?.hours ?? 168;
  const points = useMemo(
    () => (detail ? sliceHistory(detail.history, windowHours) : []),
    [detail, windowHours],
  );
  const span = detail ? historySpanHours(detail.history) : null;
  const spanNote =
    windowKey === '7d' && span !== null && span < 160
      ? `数据源仅保留约 ${span.toFixed(1)} 天`
      : null;

  // 详情取数尚在进行且还没有任何数据：整块显示加载态
  if (loading && !detail) {
    return (
      <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl border border-fd-border bg-fd-card py-16 text-sm text-fd-muted-foreground">
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        正在获取模型详情…
      </div>
    );
  }

  // 数据与错误都为空：显式错误态（仍保留 tab 之外的说明）
  if (error && !detail) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-2xl border border-fd-border bg-fd-card py-16 text-sm">
        <p className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
          <CircleAlert aria-hidden="true" className="size-4" />
          {error}
        </p>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-md px-3 py-1 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
        >
          重试
        </button>
        <Link href="/status" className="text-xs text-brand underline-offset-4 hover:underline">
          返回状态总览
        </Link>
      </div>
    );
  }

  return (
    <ModelTabs panelIdPrefix="model-detail">
      {{
        overview: (
          <OverviewPanel
            model={detail?.monitor ?? model}
            detail={detail}
            windowKey={windowKey}
            onSelect={setWindowKey}
            points={points}
            spanNote={spanNote}
          />
        ),
        perf: <PerfPanel detail={detail} points={points} />,
        api: <ApiPanel model={detail?.monitor ?? model} detail={detail} />,
      }}
    </ModelTabs>
  );
}
