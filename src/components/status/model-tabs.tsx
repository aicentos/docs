'use client';

import type { ReactNode } from 'react';
import { useUrlState } from './use-url-state';

/** 模型详情页的三个 tab。key 即 URL 的 ?tab= 取值。 */
export const MODEL_TABS = [
  { key: 'overview', label: '概览' },
  { key: 'perf', label: '性能' },
  { key: 'api', label: 'API' },
] as const;

export type ModelTabKey = (typeof MODEL_TABS)[number]['key'];

const TAB_KEYS = MODEL_TABS.map((t) => t.key) as string[];

/**
 * 模型详情页的 tab 切换。
 *
 * 当前 tab 序列化到 URL 的 ?tab=，切换用 history.replaceState（不产生历史条目，
 * 免得用户按返回键要退好几次才能离开模型页）；默认 tab（概览）不写入 query，
 * 保持 URL 干净。刷新、分享、从外部按 tab 直达都能复原。
 */
export function ModelTabs({
  children,
  panelIdPrefix,
}: {
  /** 面板内容；key 为 tab 名。只有当前 tab 的面板会被渲染 */
  children: Partial<Record<ModelTabKey, ReactNode>>;
  /** 用于生成 aria 关联的 id 前缀，避免同页多实例时 id 冲突 */
  panelIdPrefix: string;
}) {
  const [state, update] = useUrlState<{ tab: string }>(
    { tab: 'overview' },
    {
      tab: {
        serialize: (v) => (v === 'overview' ? null : v),
        parse: (raw) => (raw && TAB_KEYS.includes(raw) ? raw : undefined),
      },
    },
  );

  const active = (state.tab as ModelTabKey) ?? 'overview';

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="模型详情分区"
        className="flex flex-wrap gap-1 rounded-xl border border-fd-border bg-fd-card p-1"
      >
        {MODEL_TABS.map((t) => {
          const selected = t.key === active;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`${panelIdPrefix}-tab-${t.key}`}
              aria-selected={selected}
              aria-controls={`${panelIdPrefix}-panel-${t.key}`}
              onClick={() => update({ tab: t.key })}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
                selected
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${panelIdPrefix}-panel-${active}`}
        aria-labelledby={`${panelIdPrefix}-tab-${active}`}
        className="mt-6"
      >
        {children[active] ?? null}
      </div>
    </div>
  );
}
