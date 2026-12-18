'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HistoryPoint } from '@/lib/status';
import { formatDateTime, formatLatency } from './format';

type Props = {
  points: HistoryPoint[];
  /** 图表高度（px） */
  height?: number;
  /** Y 轴单位后缀 */
  unitLabel?: string;
};

type Datum = {
  ts: number;
  latency: number | null;
  ok: boolean;
  label: string;
};

/**
 * 延迟趋势图。失败的点在 tooltip 里标注为「故障」，
 * 曲线本身在缺失数据处断开（connectNulls=false），避免用假数据连成直线。
 */
export function LatencyChart({ points, height = 220 }: Props) {
  const data: Datum[] = points.map((p) => ({
    ts: p.ts,
    // null 与 0 都视为无数据，避免画出一条贴着 0 的假曲线
    latency: p.latency !== null && p.latency > 0 ? p.latency : null,
    ok: p.ok,
    label: formatDateTime(p.ts),
  }));

  const hasData = data.some((d) => d.latency !== null);

  if (!hasData) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-fd-border text-sm text-fd-muted-foreground"
        style={{ height }}
      >
        该时间窗内没有延迟数据
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="latencyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-brand)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-fd-border)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--color-fd-muted-foreground)' }}
            stroke="var(--color-fd-border)"
            minTickGap={40}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--color-fd-muted-foreground)' }}
            stroke="var(--color-fd-border)"
            tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}s` : `${v}ms`)}
            width={48}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--color-fd-popover)',
              border: '1px solid var(--color-fd-border)',
              borderRadius: 10,
              fontSize: 12,
              color: 'var(--color-fd-popover-foreground)',
            }}
            labelStyle={{ color: 'var(--color-fd-muted-foreground)', marginBottom: 4 }}
            formatter={(value, _name, item) => {
              // recharts 的 ValueType 允许 undefined，这里统一收敛成 number | null
              const numeric = typeof value === 'number' ? value : null;
              const datum = (item as { payload?: Datum } | undefined)?.payload;
              const text = formatLatency(numeric);
              return [datum && !datum.ok ? `${text}（当次失败）` : text, '响应延迟'];
            }}
          />
          <Area
            type="monotone"
            dataKey="latency"
            stroke="var(--color-brand)"
            strokeWidth={2}
            fill="url(#latencyFill)"
            connectNulls={false}
            dot={false}
            activeDot={{ r: 3 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
