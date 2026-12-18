'use client';

import type { HistoryPoint, ModelDetail } from '@/lib/status';
import { LatencyChart } from '../charts';
import { HeartbeatBar, HeartbeatLegend } from '../heartbeat';
import { formatDateTime, formatLatency, formatUptime, uptimeTone } from '../format';

/** 窗口展示顺序；后端返回的 windows 是对象，顺序不可靠 */
const WINDOW_ORDER = ['1h', '24h', '7d', '30d'];
const WINDOW_LABEL: Record<string, string> = {
  '1h': '1 小时',
  '24h': '24 小时',
  '7d': '7 天',
  '30d': '30 天',
};

/** 事件详情委婉化：去掉 request id 等技术细节，保留核心原因。 */
function friendlyDetail(raw: string): string {
  if (!raw) return '';
  const d = raw
    .replace(/\(request id: [^)]*\)/gi, '')
    .replace(/request id: [^)\s]*/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const friendly: Array<[RegExp, string]> = [
    [/no healthy account/i, '上游服务暂不可用'],
    [/no available (account|channel|model)/i, '上游服务暂不可用'],
    [/connection ?error|connect (refused|failed|error|reset)/i, '网络连接异常'],
    [/read ?timeout|timed out|timeout/i, '响应超时'],
    [/rate limit|too many requests/i, '请求过于频繁'],
    [/invalid (api )?key/i, '访问凭证无效'],
  ];
  for (const [re, text] of friendly) if (re.test(d)) return text;

  const codes: Array<[RegExp, string]> = [
    [/\b503\b/, '服务暂不可用'],
    [/\b502\b/, '网关异常'],
    [/\b500\b/, '服务异常'],
    [/\b429\b/, '请求过于频繁'],
    [/\b401\b/, '鉴权失败'],
    [/\b403\b/, '拒绝访问'],
    [/\b404\b/, '资源不存在'],
    [/\b421\b/, '上游暂不可用'],
  ];
  for (const [re, text] of codes) if (re.test(d)) return text;
  return d;
}

/**
 * 性能面板：SLA / SLO 分窗口统计 + 延迟分布 + 延迟趋势 + 事件记录。
 *
 * SLA 来自 /api/model/{model} 的 sla 字段（另一个后端改动）；未部署时
 * detail.sla 为 null，该区块整块隐藏而不是显示空壳。
 */
export function PerfPanel({
  detail,
  points,
}: {
  detail: ModelDetail | null;
  points: HistoryPoint[];
}) {
  const sla = detail?.sla ?? null;
  const slaWindows = sla
    ? WINDOW_ORDER.filter((w) => sla.windows[w]).map((w) => [w, sla.windows[w]] as const)
    : [];

  // 延迟分布：只用成功且有延迟值的样本
  const latencies = points
    .filter((p) => p.ok && p.latency !== null && p.latency > 0)
    .map((p) => p.latency as number);
  const avg = latencies.length
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
    : null;
  const peak = latencies.length ? Math.max(...latencies) : null;
  const fastest = latencies.length ? Math.min(...latencies) : null;
  const successRate = points.length
    ? (points.filter((p) => p.ok).length / points.length) * 100
    : null;

  const events = detail?.events ?? [];

  return (
    <div className="space-y-8">
      {/* SLA / SLO */}
      {sla && slaWindows.length > 0 && (
        <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
          <h2 className="text-sm font-semibold">SLA / SLO</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {slaWindows.map(([key, w]) => (
              <div key={key} className="rounded-xl border border-fd-border p-3">
                <p className="text-xs text-fd-muted-foreground">
                  {WINDOW_LABEL[key] ?? key}
                  {w.slo_target !== null && ` · SLO ${w.slo_target}%`}
                </p>
                <p
                  className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                    w.slo_met === null
                      ? 'text-fd-muted-foreground'
                      : w.slo_met
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {w.availability !== null ? `${w.availability}%` : '—'}
                </p>
                <p className="mt-1 text-xs text-fd-muted-foreground tabular-nums">
                  P95 {w.p95 !== null ? `${w.p95}ms` : '—'} · P99 {w.p99 !== null ? `${w.p99}ms` : '—'}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 延迟分布 */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: '平均延迟', value: avg },
          { label: '峰值延迟', value: peak },
          { label: '最快', value: fastest },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-fd-border bg-fd-card px-4 py-3 text-center"
          >
            <p className="font-mono text-lg font-bold tabular-nums">{formatLatency(item.value)}</p>
            <p className="mt-0.5 text-xs text-fd-muted-foreground">{item.label}</p>
          </div>
        ))}
        <div className="rounded-xl border border-fd-border bg-fd-card px-4 py-3 text-center">
          <p className={`font-mono text-lg font-bold tabular-nums ${uptimeTone(successRate)}`}>
            {formatUptime(successRate)}
          </p>
          <p className="mt-0.5 text-xs text-fd-muted-foreground">成功率</p>
        </div>
      </section>

      {/* 延迟 & PING 趋势 */}
      <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
        <h2 className="text-sm font-semibold">延迟 &amp; 端点 PING</h2>
        <div className="mt-4">
          <LatencyChart points={points} height={240} />
        </div>
        <div className="mt-5 border-t border-fd-border pt-4">
          <HeartbeatBar points={points} slots={60} />
          <div className="mt-3">
            <HeartbeatLegend />
          </div>
        </div>
      </section>

      {/* 事件记录：无事件时整块不渲染（空壳占位没有信息量） */}
      {events.length > 0 && (
        <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
          <h2 className="text-sm font-semibold">事件记录</h2>
          <ul className="mt-3">
            {events.map((e) => (
              <li
                key={`${e.ts}-${e.type ?? ''}`}
                className="flex items-center gap-3 border-b border-fd-border py-2 text-sm last:border-0"
              >
                <span className="shrink-0 font-mono text-xs text-fd-muted-foreground">
                  {e.ts ? formatDateTime(e.ts) : '—'}
                </span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                    e.type === 'down'
                      ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {e.type === 'down' ? '故障' : e.type === 'up' ? '恢复' : (e.type ?? '事件')}
                </span>
                <span className="min-w-0 flex-1 truncate text-fd-muted-foreground">
                  {friendlyDetail(e.detail ?? e.text ?? '') || '—'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
