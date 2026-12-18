'use client';

import type { ModelDetail, StatusModel, HistoryPoint, HistoryWindowKey } from '@/lib/status';
import { LatencyChart } from '../charts';
import { HeartbeatBar, HeartbeatLegend } from '../heartbeat';
import { WindowToggle } from '../window-toggle';
import { STATE_ICON, STATE_META, formatLatency, formatUptime, uptimeTone } from '../format';

/** 倍率 → 展示字符串：小于 1 的保留 4 位，否则 2 位 */
function fmtRatio(v: number): string {
  return v.toFixed(v < 1 ? 4 : 2);
}

/**
 * 概览面板：状态指标 + 可用率 + 定价 + 延迟趋势 + 模型信息。
 *
 * 数据来自服务端下发的 model（首屏即时可用）与客户端拉取的 detail
 * （历史点、定价倍率、端点类型、分组）。detail 缺失时各区块各自降级，
 * 不整块消失。
 */
export function OverviewPanel({
  model,
  detail,
  windowKey,
  onSelect,
  points,
  spanNote,
}: {
  model: StatusModel;
  detail: ModelDetail | null;
  windowKey: HistoryWindowKey;
  /** 时间窗切换。命名 onSelect 而非 onWindowChange —— Next 会把 on* 函数属性
   *  当作 Server Action 校验，这个仓库一律用 onSelect（见 view-toggle.tsx）。 */
  onSelect: (next: HistoryWindowKey) => void;
  points: HistoryPoint[];
  spanNote: string | null;
}) {
  const meta = STATE_META[model.state];
  const Icon = STATE_ICON[model.state];
  const pricing = detail?.pricing ?? null;

  /**
   * 三种计费模式的口径完全不同，混用会把价格显示成错的（例如按次模型的
   * 倍率是 0，按倍率算会显示成免费）：
   * - call   按次：价格在 modelPrice 的「单次调用」
   * - tiered 动态：多档位价格表，档位由上下文长度或时段决定
   * - token  按量：单一倍率，×2 得到 1M tokens 的基准价
   */
  const billing = pricing?.billing ?? null;
  const tiers = pricing?.tiers ?? [];
  const multipliers = pricing?.multipliers ?? [];
  const isCall = billing === 'call';
  const isTiered = billing === 'tiered' && tiers.length > 0;
  const callPrice = pricing?.modelPrice ?? null;
  const baseRatio = pricing?.modelRatio ?? null;
  const completionRatio = pricing?.completionRatio ?? 0;
  const inBase = baseRatio !== null && baseRatio > 0 ? baseRatio * 2 : null;
  const outBase = inBase !== null ? inBase * completionRatio : null;
  const hasTokenPricing = billing === 'token' && inBase !== null;

  const groups = pricing
    ? pricing.groups
        .filter((g) => pricing.groupRatio[g] != null)
        .sort((a, b) => pricing.groupRatio[a] - pricing.groupRatio[b])
    : [];

  const hasCache =
    !isCall && (pricing?.cacheRatio != null || pricing?.createCacheRatio != null);

  const billingLabel = isCall ? '按次计费' : isTiered ? '动态计费' : '按量计费';

  /** 模型信息三行数据：端点类型 / 分组用 chips，能力标签拆逗号为 pills */
  const endpointTypes = pricing?.endpointTypes ?? [];
  const infoGroups = pricing?.groups ?? [];
  const tagList = (pricing?.tags ?? '')
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  return (
    <div className="space-y-8">
      {/* 状态指标 */}
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fd-border bg-fd-border md:grid-cols-4">
        {[
          { label: '当前状态', value: meta.label, className: meta.textClass, withIcon: true },
          { label: '响应延迟', value: formatLatency(model.latency) },
          { label: '端点 PING', value: formatLatency(model.ping) },
          {
            label: '7 天可用率',
            value: formatUptime(model.uptime7d),
            className: uptimeTone(model.uptime7d),
          },
        ].map((item) => (
          <div key={item.label} className="bg-fd-background px-4 py-5 text-center">
            <dd className={`text-xl font-bold tabular-nums ${item.className ?? ''}`}>
              {item.withIcon && (
                <Icon aria-hidden="true" className={`mr-1 inline size-4 ${meta.textClass}`} />
              )}
              {item.value}
            </dd>
            <dt className="mt-1 text-xs text-fd-muted-foreground">{item.label}</dt>
          </div>
        ))}
      </section>

      {/* 三档可用率 */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: '1 小时可用率', value: model.uptime1h },
          { label: '24 小时可用率', value: model.uptime24h },
          { label: '7 天可用率', value: model.uptime7d },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-fd-border bg-fd-card px-4 py-3 text-center"
          >
            <p className={`text-lg font-bold tabular-nums ${uptimeTone(item.value)}`}>
              {formatUptime(item.value)}
            </p>
            <p className="mt-0.5 text-xs text-fd-muted-foreground">{item.label}</p>
          </div>
        ))}
      </section>

      {/* 定价 */}
      {pricing && (hasTokenPricing || isCall || isTiered) && (
        <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
          <h2 className="text-sm font-semibold">
            定价
            <span className="ml-2 font-normal text-fd-muted-foreground">
              {billingLabel}
              {hasTokenPricing && ` · 倍率 ${fmtRatio(baseRatio ?? 0)}`}
            </span>
          </h2>

          {/* 按次：展示单次价格，倍率体系不适用 */}
          {isCall ? (
            <div className="mt-4 rounded-xl bg-fd-muted/40 p-4">
              <p className="text-xs text-fd-muted-foreground">单次调用</p>
              <p className="mt-1 font-mono text-2xl font-bold">
                {callPrice !== null && callPrice > 0
                  ? `¥${callPrice.toFixed(callPrice < 1 ? 4 : 2)}`
                  : '—'}
              </p>
              <p className="mt-1 text-[11px] text-fd-muted-foreground">
                按次计费，与输入输出长度无关。
              </p>
            </div>
          ) : isTiered ? (
            /* 动态计费：逐档列出，档位条件决定实际单价 */
            <div className="mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fd-muted-foreground">
                分档价格表
              </h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-fd-muted-foreground">
                      <th className="py-2 text-left font-medium">档位</th>
                      <th className="py-2 text-right font-medium">输入</th>
                      <th className="py-2 text-right font-medium">输出</th>
                      <th className="py-2 text-right font-medium">缓存读取</th>
                      <th className="py-2 text-right font-medium">缓存写入</th>
                      {tiers.some((t) => t.cacheWrite1h !== null) && (
                        <th className="py-2 text-right font-medium">缓存写入(1h)</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {tiers.map((t) => (
                      <tr key={t.name} className="border-t border-fd-border">
                        <td className="py-2 align-top">
                          <span className="rounded bg-fd-muted px-2 py-0.5 font-mono text-xs">
                            {t.name}
                          </span>
                          {t.condition && (
                            <p className="mt-1 text-[11px] text-fd-muted-foreground">
                              {t.condition}
                            </p>
                          )}
                        </td>
                        <td className="py-2 text-right font-mono text-xs tabular-nums align-top">
                          ¥{fmtRatio(t.input)}
                        </td>
                        <td className="py-2 text-right font-mono text-xs tabular-nums align-top">
                          ¥{fmtRatio(t.output)}
                        </td>
                        <td className="py-2 text-right font-mono text-xs tabular-nums align-top text-fd-muted-foreground">
                          {t.cacheRead !== null ? `¥${fmtRatio(t.cacheRead)}` : '—'}
                        </td>
                        <td className="py-2 text-right font-mono text-xs tabular-nums align-top text-fd-muted-foreground">
                          {t.cacheWrite !== null ? `¥${fmtRatio(t.cacheWrite)}` : '—'}
                        </td>
                        {tiers.some((x) => x.cacheWrite1h !== null) && (
                          <td className="py-2 text-right font-mono text-xs tabular-nums align-top text-fd-muted-foreground">
                            {t.cacheWrite1h !== null ? `¥${fmtRatio(t.cacheWrite1h)}` : '—'}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[11px] text-fd-muted-foreground">
                单位 1M tokens。价格随用量档位 / 请求时段动态调整，最终以 aicentos 官网结算为准。
              </p>

              {/* 时段乘数：命中时在档位价上整体相乘（可能加价也可能折扣） */}
              {multipliers.length > 0 && (
                <div className="mt-4 rounded-xl border border-fd-border p-3">
                  <p className="text-xs font-semibold text-fd-foreground">时段倍率</p>
                  <ul className="mt-2 space-y-1">
                    {multipliers.map((m) => (
                      <li
                        key={m.condition}
                        className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-fd-muted-foreground"
                      >
                        <span className="min-w-0">{m.condition}</span>
                        <span className="shrink-0 font-mono tabular-nums">
                          ×{m.factor}
                          <span className="ml-2">
                            输入 ¥{fmtRatio((tiers[0]?.input ?? 0) * m.factor)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] text-fd-muted-foreground">
                    多条规则同时命中时相乘；未命中按基准价结算。
                  </p>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-fd-muted/40 p-4">
                  <p className="text-xs text-fd-muted-foreground">输入</p>
                  <p className="mt-1 font-mono text-xl font-bold">{fmtRatio(inBase ?? 0)}</p>
                </div>
                <div className="rounded-xl bg-fd-muted/40 p-4">
                  <p className="text-xs text-fd-muted-foreground">输出</p>
                  <p className="mt-1 font-mono text-xl font-bold">
                    {outBase !== null ? fmtRatio(outBase) : '—'}
                  </p>
                </div>
              </div>

              {hasCache && (
                <div className="mt-3 flex flex-wrap justify-between gap-2 rounded-xl bg-fd-muted/40 p-3 text-xs text-fd-muted-foreground">
                  <span>缓存读取 {fmtRatio((inBase ?? 0) * (pricing.cacheRatio ?? 0))}</span>
                  <span>缓存写入 {fmtRatio((inBase ?? 0) * (pricing.createCacheRatio ?? 0))}</span>
                </div>
              )}
            </>
          )}

          {/* 分组：按次模型列出分组名（倍率无意义）；动态 / 按量给出分组价 */}
          {groups.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fd-muted-foreground">
                可用分组
              </h3>
              {isCall ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {groups.map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-fd-border px-2 py-0.5 font-mono text-xs text-fd-muted-foreground"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              ) : isTiered ? (
                /* 动态计费的分组价 = 档位价 × 分组倍率，逐组列出各档 */
                <div className="mt-2 space-y-3">
                  {groups.map((g) => {
                    const r = pricing.groupRatio[g];
                    return (
                      <div key={g} className="rounded-xl border border-fd-border p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs">{g}</span>
                          <span className="font-mono text-xs text-fd-muted-foreground">{r}x</span>
                        </div>
                        <ul className="mt-2 space-y-1">
                          {tiers.map((t) => (
                            <li
                              key={t.name}
                              className="flex flex-wrap items-baseline gap-x-3 text-[11px] text-fd-muted-foreground"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="font-mono">{t.name}</span>
                                {t.condition ? `: ${t.condition}` : ''}
                              </span>
                              <span className="font-mono tabular-nums">
                                输入 ¥{fmtRatio(t.input * r)} · 输出 ¥{fmtRatio(t.output * r)}
                                {t.cacheRead !== null && ` · 缓存读 ¥${fmtRatio(t.cacheRead * r)}`}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              ) : !hasTokenPricing ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {groups.map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-fd-border px-2 py-0.5 font-mono text-xs text-fd-muted-foreground"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              ) : (
                <>
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-fd-muted-foreground">
                          <th className="py-2 text-left font-medium">分组</th>
                          <th className="py-2 text-right font-medium">倍率</th>
                          <th className="py-2 text-right font-medium">输入</th>
                          <th className="py-2 text-right font-medium">输出</th>
                        </tr>
                      </thead>
                      <tbody>
                        {groups.map((g) => {
                          const r = pricing.groupRatio[g];
                          return (
                            <tr key={g} className="border-t border-fd-border">
                              <td className="py-2 font-mono text-xs">{g}</td>
                              <td className="py-2 text-right font-mono text-xs text-fd-muted-foreground">
                                {r}x
                              </td>
                              <td className="py-2 text-right font-mono text-xs">
                                {fmtRatio((inBase ?? 0) * r)}
                              </td>
                              <td className="py-2 text-right font-mono text-xs">
                                {outBase !== null ? fmtRatio(outBase * r) : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-2 text-[11px] text-fd-muted-foreground">
                    单位 1M tokens，价格随分组倍率变化；最终以 aicentos 官网结算为准。
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      )}

      {/* 延迟趋势 */}
      <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">延迟趋势</h2>
          <WindowToggle value={windowKey} onSelect={onSelect} note={spanNote} />
        </div>

        <div className="mt-4">
          <LatencyChart points={points} />
        </div>

        {detail && (
          <div className="mt-5 border-t border-fd-border pt-4">
            <p className="mb-2 text-xs text-fd-muted-foreground">
              最近检测（每次一格，悬停查看详情）
            </p>
            <HeartbeatBar points={points} slots={60} />
            <div className="mt-3">
              <HeartbeatLegend />
            </div>
          </div>
        )}
      </section>

      {/* 模型信息 */}
      {(endpointTypes.length > 0 || infoGroups.length > 0 || tagList.length > 0) && (
        <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
          <h2 className="text-sm font-semibold">模型信息</h2>
          <dl className="mt-4 space-y-5">
            {/* 端点类型：协议标识，等宽 chip + 品牌色圆点 */}
            {endpointTypes.length > 0 && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fd-muted-foreground">
                  端点类型
                </dt>
                <dd className="mt-2.5 flex flex-wrap gap-1.5">
                  {endpointTypes.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 font-mono text-xs text-fd-muted-foreground"
                    >
                      <span aria-hidden="true" className="size-1 rounded-full bg-brand" />
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            )}

            {/* 可用分组：与定价区口径一致，给出各组倍率下的输入/输出价格 */}
            {pricing && groups.length > 0 && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fd-muted-foreground">
                  可用分组
                </dt>
                <dd className="mt-2.5 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-fd-muted-foreground">
                        <th className="py-2 text-left font-medium">分组</th>
                        <th className="py-2 text-right font-medium">倍率</th>
                        <th className="py-2 text-right font-medium">输入</th>
                        <th className="py-2 text-right font-medium">输出</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groups.map((g) => {
                        const r = pricing.groupRatio[g];
                        return (
                          <tr key={g} className="border-t border-fd-border">
                            <td className="py-2">
                              <span className="font-mono text-xs">{g}</span>
                              {pricing.groupDescriptions[g] && (
                                <p className="mt-0.5 text-[11px] text-fd-muted-foreground">
                                  {pricing.groupDescriptions[g]}
                                </p>
                              )}
                            </td>
                            <td className="py-2 text-right font-mono text-xs text-fd-muted-foreground align-top">
                              {r}x
                            </td>
                            {/* 口径与官方主站一致：
                                动态计费 = 各档位价 × 组倍率；按量 = 基准价 × 组倍率；
                                按次 = 单次价 × 组倍率 */}
                            <td className="py-2 text-right font-mono text-xs tabular-nums align-top">
                              {isTiered
                                ? tiers[0]
                                  ? `¥${fmtRatio(tiers[0].input * r)}`
                                  : '—'
                                : hasTokenPricing
                                  ? `¥${fmtRatio((inBase ?? 0) * r)}`
                                  : callPrice !== null && callPrice > 0
                                    ? `¥${(callPrice * r).toFixed(4)}`
                                    : '—'}
                            </td>
                            <td className="py-2 text-right font-mono text-xs tabular-nums align-top">
                              {isTiered
                                ? tiers[0]
                                  ? `¥${fmtRatio(tiers[0].output * r)}`
                                  : '—'
                                : hasTokenPricing && outBase !== null
                                  ? `¥${fmtRatio(outBase * r)}`
                                  : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className="mt-2 text-[11px] text-fd-muted-foreground">
                    {isCall
                      ? '单位：单次调用（已乘分组倍率）；最终以 aicentos 官网结算为准。'
                      : '单位 1M tokens，价格随分组倍率变化；最终以 aicentos 官网结算为准。'}
                  </p>
                </dd>
              </div>
            )}

            {/* 能力标签：中文词用圆角 pill，视觉上与协议 chip 区分 */}
            {tagList.length > 0 && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fd-muted-foreground">
                  能力标签
                </dt>
                <dd className="mt-2.5 flex flex-wrap gap-1.5">
                  {tagList.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-fd-border bg-fd-muted/50 px-2.5 py-0.5 text-xs text-fd-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}
    </div>
  );
}
