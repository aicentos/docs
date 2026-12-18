'use client';

import type { HistoryPoint } from '@/lib/status';
import { formatDateTime, formatLatency } from './format';

/** 单次检测的状态档位，与官方状态页一致 */
function pointTone(point: HistoryPoint): { cls: string; label: string } {
  if (!point.ok) return { cls: 'bg-rose-500', label: '故障' };
  const latency = point.latency ?? 0;
  if (latency > 12_000) return { cls: 'bg-amber-500', label: '延迟' };
  return { cls: 'bg-emerald-500', label: '正常' };
}

/**
 * 心跳条（Uptime Kuma 风格）：每次检测渲染一格。
 * 数据不足时左侧补灰格，表示「暂无数据」而不是「正常」。
 */
export function HeartbeatBar({
  points,
  slots = 48,
  height = 'h-5',
}: {
  points: HistoryPoint[];
  slots?: number;
  height?: string;
}) {
  const sampled = (() => {
    if (points.length === 0) return [];
    if (points.length <= slots) return points;
    return Array.from({ length: slots }, (_, i) => {
      const idx = Math.min(points.length - 1, Math.floor(((i + 1) * points.length) / slots) - 1);
      return points[idx];
    });
  })();

  const cells = sampled.map((p) => {
    const tone = pointTone(p);
    return {
      cls: tone.cls,
      title: `${formatDateTime(p.ts)} · ${tone.label} · ${formatLatency(p.latency)}`,
    };
  });

  while (cells.length < slots) {
    cells.unshift({ cls: 'bg-fd-border', title: '暂无数据' });
  }

  return (
    <div className="flex items-end gap-[3px]" role="img" aria-label="各次检测结果">
      {cells.map((cell, i) => (
        <span
          key={i}
          title={cell.title}
          className={`${height} w-full min-w-[3px] rounded-[2px] ${cell.cls}`}
        />
      ))}
    </div>
  );
}

/** 心跳条的图例 */
export function HeartbeatLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fd-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-emerald-500" />
        正常
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-amber-500" />
        延迟
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-rose-500" />
        故障
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-fd-border" />
        无数据
      </span>
    </div>
  );
}
