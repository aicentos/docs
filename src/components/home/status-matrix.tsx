'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from '@/components/app-link';
import { ModelFamilyIcon } from '@/components/model-family-icon';
import { useStatusSnapshot } from '@/components/live-status-badge';
import { formatLatency, formatUptime, STATE_ICON, STATE_META } from '@/components/status/format';
import type { ModelState, StatusModel } from '@/lib/status';

/** 图例与文案下标一一对应：正常 / 延迟 / 故障 */
const STATES: readonly ModelState[] = ['ok', 'warn', 'bad'];

export type StatusMatrixCopy = {
  title: string;
  hint: string;
  legend: [string, string, string];
  loading: string;
  unavailable: string;
  cta: string;
};

/** 骨架屏每行的方块数，只求形似，不对应真实数据 */
const SKELETON_ROWS = [16, 24, 20, 9, 12, 6];

/**
 * 模型实时状态点阵：每个方块是一个在测模型，按系列分行，颜色即巡检状态。
 * 与巡检徽标、数据条共用同一个 /api/status 请求。
 *
 * 颜色不单独承载含义：图例带图标 + 文案 + 计数，每个方块有 aria-label，
 * 系列名和色块分别链接到系列页、模型详情；悬停或聚焦时显示该模型读数。
 */
export function StatusMatrix({ copy, href }: { copy: StatusMatrixCopy; href: string }) {
  const snapshot = useStatusSnapshot();
  const [active, setActive] = useState<StatusModel | null>(null);
  const [focused, setFocused] = useState<StatusModel | null>(null);
  const selected = focused ?? active;
  const stateLabel = (state: ModelState) => copy.legend[STATES.indexOf(state)];
  /** 读数行与方块 aria-label 共用：模型名 · 状态 · 24h 可用率 · 延迟 */
  const describe = (model: StatusModel) =>
    `${model.model} · ${stateLabel(model.state)} · 24h ${formatUptime(model.uptime24h)} · ${formatLatency(model.latency)}`;

  return (
    <div className="flex flex-col rounded-xl border border-fd-border bg-fd-card p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className="font-semibold">{copy.title}</h3>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fd-muted-foreground">
          {STATES.map((state) => {
            const Icon = STATE_ICON[state];
            return (
              <li key={state} className="inline-flex items-center gap-1.5">
                <Icon aria-hidden="true" className={`size-3.5 ${STATE_META[state].textClass}`} />
                {stateLabel(state)}
                {snapshot && (
                  <span className="font-medium text-fd-foreground tabular-nums">{snapshot.counts[state]}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6">
        {snapshot === undefined && (
          <div aria-busy="true" className="space-y-2.5">
            <span className="sr-only">{copy.loading}</span>
            {SKELETON_ROWS.map((count, row) => (
              <div key={row} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3">
                <span className="h-2.5 w-14 rounded bg-fd-foreground/10" />
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: count }, (_, index) => (
                    <span
                      key={index}
                      className="size-3.5 animate-pulse rounded-[3px] bg-fd-foreground/10 motion-reduce:animate-none"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {snapshot === null && <p className="text-sm text-fd-muted-foreground">{copy.unavailable}</p>}

        {snapshot && (
          <div className="space-y-2.5" onMouseLeave={() => setActive(null)}>
            {snapshot.families.map((family) => (
              <div key={family.key} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3">
                <Link
                  href={`/status/${encodeURIComponent(family.key)}`}
                  prefetch={false}
                  className="flex min-w-0 items-center gap-2 rounded-sm font-mono text-[11px] text-fd-muted-foreground hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                >
                  <ModelFamilyIcon family={family.key} />
                  <span className="truncate">{family.key}</span>
                </Link>
                <div role="group" aria-label={family.label} className="flex flex-wrap gap-1">
                  {family.models.map((model) => (
                    <Link
                      key={model.model}
                      href={`/status/model/${encodeURIComponent(model.model)}`}
                      prefetch={false}
                      aria-label={describe(model)}
                      title={describe(model)}
                      onMouseEnter={() => setActive(model)}
                      onFocus={() => setFocused(model)}
                      onBlur={() => setFocused(null)}
                      className={`home-status-dot size-3.5 rounded-[3px] transition-shadow focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-1 focus-visible:ring-offset-fd-card focus-visible:outline-none ${STATE_META[model.state].dotClass} ${
                        selected?.model === model.model
                          ? 'ring-2 ring-fd-foreground/70 ring-offset-1 ring-offset-fd-card'
                          : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-fd-border pt-4 text-xs">
        <p className="min-w-0 truncate text-fd-muted-foreground">{selected ? describe(selected) : copy.hint}</p>
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1 rounded-sm font-semibold text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
        >
          {copy.cta}
          <ArrowRight
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </div>
    </div>
  );
}
