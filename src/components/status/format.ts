import { CircleAlert, CircleCheck, CircleMinus } from 'lucide-react';
import type { ModelState } from '@/lib/status';

/** 三档状态对应的图标，供列表行 / 卡片 / 详情页状态栏共用 */
export const STATE_ICON = {
  ok: CircleCheck,
  warn: CircleMinus,
  bad: CircleAlert,
} as const;

/** 三档状态的文案与配色。文案与官方状态页一致：正常 / 延迟 / 故障 */
export const STATE_META: Record<
  ModelState,
  { label: string; textClass: string; bgClass: string; dotClass: string }
> = {
  ok: {
    label: '正常',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    dotClass: 'bg-emerald-500',
  },
  warn: {
    label: '延迟',
    textClass: 'text-amber-600 dark:text-amber-400',
    bgClass: 'bg-amber-500/10',
    dotClass: 'bg-amber-500',
  },
  bad: {
    label: '故障',
    textClass: 'text-rose-600 dark:text-rose-400',
    bgClass: 'bg-rose-500/10',
    dotClass: 'bg-rose-500',
  },
};

/** 可用率配色，阈值与官方状态页一致：>=95 绿、>=80 黄、其余红 */
export function uptimeTone(value: number | null): string {
  if (value === null) return 'text-fd-muted-foreground';
  if (value >= 95) return 'text-emerald-600 dark:text-emerald-400';
  if (value >= 80) return 'text-amber-600 dark:text-amber-400';
  return 'text-rose-600 dark:text-rose-400';
}

export function formatUptime(value: number | null): string {
  if (value === null) return '—';
  return `${value.toFixed(value >= 99.95 ? 0 : 1)}%`;
}

/**
 * 延迟格式化。无数据时返回「—」而不是 0ms —— 上游约 20% 的模型
 * last_latency 为 null 或 0，渲染成 0ms 会误导用户以为响应极快。
 */
export function formatLatency(ms: number | null): string {
  if (ms === null || ms <= 0) return '—';
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
}

/** 相对时间，用于「最后检测」之类的展示 */
export function formatRelative(tsSeconds: number | null): string {
  if (tsSeconds === null) return '—';
  const diff = Date.now() / 1000 - tsSeconds;
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  return `${Math.floor(diff / 86400)} 天前`;
}

export function formatDateTime(tsSeconds: number): string {
  return new Date(tsSeconds * 1000).toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** 系列整体状态：有故障即故障，有延迟即延迟，否则正常 */
export function familyOverall(counts: Record<ModelState, number>): ModelState {
  if (counts.bad > 0) return 'bad';
  if (counts.warn > 0) return 'warn';
  return 'ok';
}
