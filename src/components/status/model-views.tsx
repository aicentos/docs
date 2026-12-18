'use client';

import { useMemo } from 'react';
import { Search } from 'lucide-react';
import {
  type HistoryPoint,
  type ModelState,
  type StatusModel,
  HISTORY_WINDOWS,
  sliceHistory,
} from '@/lib/status';
import { ViewToggle, VIEW_MODES, type ViewMode } from './view-toggle';
import { ModelListBody } from './model-list';
import { useUrlState } from './use-url-state';
import { STATE_META } from './format';

type Filter = 'all' | ModelState;

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'bad', label: '故障' },
  { key: 'warn', label: '延迟' },
  { key: 'ok', label: '正常' },
];

type ViewState = {
  view: ViewMode;
  window: string;
  filter: Filter;
  q: string;
};

/** 合法的视图 / 时间窗 / 筛选取值，用于从 URL 反序列化时校验 */
const VIEW_KEYS = VIEW_MODES.map((m) => m.key) as string[];
const WINDOW_KEYS = HISTORY_WINDOWS.map((w) => w.key) as string[];
const FILTER_KEYS = FILTERS.map((f) => f.key) as string[];

/** 取数组首值：URL 里同名参数可能出现多次，只认第一个 */
function firstParam(raw: string | null): string | null {
  if (raw === null) return null;
  return raw;
}

/**
 * 全部模型的展示区，支持视图切换 / 状态筛选 / 名称搜索 / 时间窗切换。
 *
 * 四类状态全部序列化到 URL query（view / window / filter / q），任一状态变化
 * 都通过 history.replaceState 反映到地址栏，刷新、分享、收藏均可复原；
 * 外部脚本也能直接解析这些参数。
 *
 * 历史点由父级（总览页 / 分组页）通过 /api/overview 一次性取回后下发，
 * 组件自身不再扇出请求。showFamily 用于在总览页显示所属系列，分组页内则不必重复。
 */
export function ModelViews({
  models,
  histories,
  loading = false,
  showFamily = false,
  heading = '全部模型',
}: {
  models: StatusModel[];
  histories: Record<string, HistoryPoint[]>;
  /** 父级取数中：仅用于文案提示，不影响已有数据的渲染 */
  loading?: boolean;
  showFamily?: boolean;
  heading?: string;
}) {
  const [state, update] = useUrlState<ViewState>(
    { view: 'heartbeat', window: '7d', filter: 'all', q: '' },
    {
      view: {
        serialize: (v) => (v === 'heartbeat' ? null : v),
        parse: (raw) => (raw && VIEW_KEYS.includes(raw) ? (raw as ViewMode) : undefined),
      },
      window: {
        serialize: (v) => (v === '7d' ? null : v),
        parse: (raw) => (raw && WINDOW_KEYS.includes(raw) ? raw : undefined),
      },
      filter: {
        serialize: (v) => (v === 'all' ? null : v),
        parse: (raw) => (raw && FILTER_KEYS.includes(raw) ? (raw as Filter) : undefined),
      },
      q: {
        serialize: (v) => (v.trim() ? v : null),
        parse: (raw) => {
          const v = firstParam(raw);
          return v === null || v === '' ? undefined : v;
        },
      },
    },
  );

  const mode = state.view;
  const filter = state.filter;
  const query = state.q;
  const windowKey = state.window as (typeof HISTORY_WINDOWS)[number]['key'];

  const windowHours = HISTORY_WINDOWS.find((w) => w.key === windowKey)?.hours ?? 24;
  const windowLabel = `最近 ${HISTORY_WINDOWS.find((w) => w.key === windowKey)?.label ?? ''}`;

  const sliced = useMemo(() => {
    const out: Record<string, HistoryPoint[]> = {};
    for (const [k, v] of Object.entries(histories)) out[k] = sliceHistory(v, windowHours);
    return out;
  }, [histories, windowHours]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (filter !== 'all' && m.state !== filter) return false;
      if (q && !m.model.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [models, filter, query]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: models.length, ok: 0, warn: 0, bad: 0 };
    for (const m of models) c[m.state] += 1;
    return c;
  }, [models]);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{heading}</h2>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            共 {filtered.length} 个模型
            {loading && ' · 心跳数据加载中…'}
          </p>
        </div>
        <ViewToggle value={mode} onSelect={(next) => update({ view: next })} />
      </div>

      {/* 筛选栏：允许换行。不要用 w-max + overflow-x-auto ——
          那会把文档布局 grid 内容列的 min-content 撑大，导致整页横向溢出。 */}
      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="inline-flex shrink-0 rounded-lg border border-fd-border bg-fd-card p-0.5">
            {FILTERS.map((f) => {
              const active = filter === f.key;
              const tone =
                f.key === 'bad'
                  ? STATE_META.bad.textClass
                  : f.key === 'warn'
                    ? STATE_META.warn.textClass
                    : f.key === 'ok'
                      ? STATE_META.ok.textClass
                      : '';
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => update({ filter: f.key })}
                  aria-pressed={active}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
                    active
                      ? 'bg-fd-primary text-fd-primary-foreground'
                      : `hover:bg-fd-accent hover:text-fd-accent-foreground ${tone}`
                  }`}
                >
                  {f.label}
                  <span className="ml-1.5 tabular-nums opacity-70">{counts[f.key]}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex shrink-0 rounded-lg border border-fd-border bg-fd-card p-0.5">
            {HISTORY_WINDOWS.map((w) => (
              <button
                key={w.key}
                type="button"
                onClick={() => update({ window: w.key })}
                aria-pressed={windowKey === w.key}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
                  windowKey === w.key
                    ? 'bg-fd-primary text-fd-primary-foreground'
                    : 'text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <label className="relative w-full min-w-0 sm:w-auto sm:max-w-xs sm:flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fd-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="搜索模型名…"
              className="w-full rounded-lg border border-fd-border bg-fd-card py-1.5 pr-3 pl-8 text-sm outline-none transition-colors placeholder:text-fd-muted-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
            />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-fd-border py-12 text-center text-sm text-fd-muted-foreground">
          没有匹配的模型
        </p>
      ) : (
        <ModelListBody
          models={filtered}
          histories={sliced}
          mode={mode}
          windowKey={windowKey}
          windowLabel={windowLabel}
          showFamily={showFamily}
          footerNote={`${windowLabel} · 每次检测一格`}
        />
      )}
    </section>
  );
}
