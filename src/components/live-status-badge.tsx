'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from '@/components/app-link';
import { deriveOverall, fetchStatusSnapshot, type StatusSnapshot } from '@/lib/status';
import { formatLatency, formatUptime } from '@/components/status/format';
import type { Locale } from '@/lib/i18n';

/**
 * 首页的真实数据源。静态导出站点没有服务端兜底，status 数据只能在
 * 客户端取（06 篇 H-2 的结论）；首页的巡检徽标、面板卡 LIVE 标、
 * 数据条 3/4 格共用这同一个模块级请求，整页只发一次 /api/status。
 *
 * null 表示失败或超时，undefined 表示请求中。iframe 嵌入失败时隐藏实时区域，
 * 独立访问时保留各自的回退文案。
 */
let snapshotPromise: Promise<StatusSnapshot | null> | null = null;
function loadSnapshot(): Promise<StatusSnapshot | null> {
  snapshotPromise ??= fetchStatusSnapshot(8_000).catch(() => null);
  return snapshotPromise;
}

/** undefined = 请求中；null = 失败/超时；其余为快照 */
export function useStatusSnapshot(): StatusSnapshot | null | undefined {
  const [snapshot, setSnapshot] = useState<StatusSnapshot | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    void loadSnapshot().then((snapshot) => {
      if (alive) setSnapshot(snapshot);
    });
    return () => {
      alive = false;
    };
  }, []);
  return snapshot;
}

/** 展示降级只判断是否内嵌，避免 Firefox 导航后 referrer 改变导致漏判。 */
function hideFailedEmbeddedStatus(snapshot: StatusSnapshot | null | undefined): boolean {
  if (typeof window === 'undefined' || snapshot !== null) return false;

  try {
    return window.top !== window.self;
  } catch {
    // 浏览上下文访问受限时，隐藏无法读取的状态数据。
    return true;
  }
}

/** 复用共享请求；iframe 取数失败时移除完整区域，不留下空容器。 */
export function StatusVisibility({ children }: { children: ReactNode }) {
  const snapshot = useStatusSnapshot();
  return hideFailedEmbeddedStatus(snapshot) ? null : children;
}

/** overall 状态的本地化短文案（status API 返回的是中文，外语页不能直接用） */
const STATE_TEXT: Record<Locale, Record<'ok' | 'warn' | 'bad', string>> = {
  zh: { ok: '所有服务运行正常', warn: '部分服务延迟或异常', bad: '服务出现故障' },
  en: { ok: 'All services operational', warn: 'Partial degradation', bad: 'Service disruption' },
  fr: { ok: 'Tous les services opérationnels', warn: 'Dégradation partielle', bad: 'Interruption de service' },
  ru: { ok: 'Все сервисы работают', warn: 'Частичная деградация', bad: 'Сбой сервиса' },
  ja: { ok: '全サービス正常稼働中', warn: '一部サービスに遅延・異常', bad: 'サービス障害発生中' },
  vi: { ok: 'Mọi dịch vụ hoạt động bình thường', warn: 'Một phần suy giảm', bad: 'Đang có sự cố dịch vụ' },
  'zh-TW': { ok: '所有服務運行正常', warn: '部分服務延遲或異常', bad: '服務出現故障' },
};

const UPTIME_7D_LABEL: Record<Locale, string> = {
  zh: '近 7 天可用率',
  en: '7-day uptime',
  fr: 'Dispo. 7 j',
  ru: 'Аптайм 7 д',
  ja: '7日間稼働率',
  vi: 'Khả dụng 7 ngày',
  'zh-TW': '近 7 天可用率',
};

const DOT: Record<'ok' | 'warn' | 'bad', string> = {
  ok: 'bg-emerald-500',
  warn: 'bg-amber-500',
  bad: 'bg-red-500',
};

/**
 * Hero 终端卡边上的巡检徽标（text 形态）与平台面板卡的 LIVE 标（pill 形态）。
 *
 * 数据到达前渲染 fallbackText，成功后按真实状态着色与措辞。
 * iframe 嵌入失败时由 StatusVisibility 隐藏完整徽标，独立访问保留回退文案。
 */
export function LiveStatusBadge({
  lang,
  variant,
  fallbackText,
}: {
  lang: Locale;
  variant: 'text' | 'pill';
  fallbackText: string;
}) {
  const snapshot = useStatusSnapshot();

  if (variant === 'pill') {
    // 面板卡本身就是状态页入口：ok 时亮 LIVE，异常时如实显示降级/故障
    if (!snapshot) {
      return (
        <>
          <span aria-hidden="true" className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
          LIVE
        </>
      );
    }
    const state = deriveOverall(snapshot.counts).key;
    if (state === 'ok') {
      return (
        <>
          <span aria-hidden="true" className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          LIVE
        </>
      );
    }
    return (
      <>
        <span
          aria-hidden="true"
          className={`relative inline-flex size-1.5 rounded-full ${DOT[state]}`}
        />
        {state === 'warn' ? 'DEGRADED' : 'OUTAGE'}
      </>
    );
  }

  // text 形态：状态文案 + 7 天可用率（ok 时），异常时用本地化状态文案
  if (!snapshot) {
    return (
      <>
        <span aria-hidden="true" className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        {fallbackText}
      </>
    );
  }

  const overall = deriveOverall(snapshot.counts);
  const text =
    overall.key === 'ok'
      ? `${STATE_TEXT[lang].ok} · ${UPTIME_7D_LABEL[lang]} ${formatUptime(snapshot.uptime7d)}`
      : STATE_TEXT[lang][overall.key];

  return (
    <>
      <span aria-hidden="true" className={`relative inline-flex size-2 rounded-full ${DOT[overall.key]}`} />
      {text}
    </>
  );
}

/**
 * 首页深色数据条的一格（stat tile）：标签在上、数值在下。
 * dt 必须先于 dd（dl 的内容模型要求）。大号数值用比例数字，不加 tabular-nums。
 * 自带 bg-ink：数据条用 gap-px + 半透明底色画分隔线，格子须盖住底色。
 */
export function MetricTile({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <div className="group relative bg-ink px-6 py-8 transition-colors hover:bg-white/5 focus-within:bg-white/5 focus-within:ring-2 focus-within:ring-white/70 focus-within:ring-inset md:py-10">
      <dt className="text-sm text-white/60">{label}</dt>
      <dd className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-[2.5rem]">
        {/* 链接覆盖整格，同时保留 dt/dd 的定义列表语义。 */}
        <Link
          href={href}
          aria-label={`${label} ${value}`}
          className="underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline group-focus-within:underline focus-visible:outline-none"
        >
          {value}
        </Link>
      </dd>
    </div>
  );
}

/**
 * 数据条第 3/4 格：近 24h 可用率与跨模型平均延迟。
 * 服务端只渲染标签（字典），数值在客户端从共享快照计算；
 * iframe 嵌入失败时移除整格，独立访问失败时显示 —。
 */
export function LiveMetricCell({
  label,
  kind,
  href,
}: {
  label: string;
  kind: 'uptime' | 'latency';
  href: string;
}) {
  const snapshot = useStatusSnapshot();
  if (hideFailedEmbeddedStatus(snapshot)) return null;

  let value = '—';
  if (snapshot) {
    if (kind === 'uptime') {
      const values = snapshot.models
        .map((model) => model.uptime24h)
        .filter((v): v is number => v !== null);
      if (values.length > 0) {
        value = formatUptime(values.reduce((a, b) => a + b, 0) / values.length);
      }
    } else {
      const values = snapshot.models
        .map((model) => model.latency)
        .filter((v): v is number => v !== null);
      if (values.length > 0) {
        value = formatLatency(values.reduce((a, b) => a + b, 0) / values.length);
      }
    }
  }

  return <MetricTile label={label} value={value} href={href} />;
}
