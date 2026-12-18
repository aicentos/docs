'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CircleAlert, Loader2, RefreshCw } from 'lucide-react';
import {
  fetchModelDetail,
  type ModelDetail,
  type StatusModel,
  type HistoryPoint,
  HISTORY_WINDOWS,
  type HistoryWindowKey,
  sliceHistory,
  historySpanHours,
} from '@/lib/status';
import { LatencyChart } from './charts';
import { WindowToggle } from './window-toggle';
import { ViewToggle, type ViewMode } from './view-toggle';
import { ModelListBody } from './model-list';
import { useStatusOverview } from './use-status';
import { useUrlState } from './use-url-state';

/** 模型列表，支持三种展示方式 */
function ModelViews({
  models,
  histories,
  windowKey,
  windowLabel,
}: {
  models: StatusModel[];
  histories: Record<string, HistoryPoint[]>;
  windowKey: HistoryWindowKey;
  windowLabel: string;
}) {
  const [mode, setMode] = useState<ViewMode>('heartbeat');

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">全部模型</h2>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            点击模型名查看完整历史与事件。
          </p>
        </div>
        <ViewToggle value={mode} onSelect={setMode} />
      </div>

      <ModelListBody
        models={models}
        histories={histories}
        mode={mode}
        windowKey={windowKey}
        windowLabel={windowLabel}
        indicator="icon"
        windowLabelPerRow
      />
    </section>
  );
}

/**
 * 分组详情页的取数外壳：用服务端下发的模型列表与历史点做首屏，
 * 挂载后交给 useStatusOverview 轮询（单次 /api/overview），
 * 历史点通过 props 下发给 FamilyDetail，组件内部不再扇出请求。
 */
export function FamilyDetailClient({
  fam,
  initialModels,
  initialHistories,
}: {
  fam: string;
  initialModels: StatusModel[];
  initialHistories: Record<string, HistoryPoint[]>;
}) {
  const { snapshot, histories, loading } = useStatusOverview(undefined, initialHistories);

  // 尚未取到快照时（首屏前的空档）先用构建时下发的模型列表兜底；
  // 一旦轮询到快照就只认服务端口径：本组已下架 / 停用时返回空列表，
  // 交由 FamilyDetail 渲染显式空态，绝不用 initialModels 伪装成仍有数据。
  const models = snapshot
    ? (snapshot.families.find((f) => f.key === fam)?.models ?? [])
    : initialModels;

  return <FamilyDetail models={models} histories={histories} loading={loading} />;
}

/**
 * 分组详情页。模型列表与各模型历史由服务端一次性下发（首屏即有内容并利于 SEO），
 * 首个模型的大图另取 /api/model 全量历史（overview 的历史按 points 上限截断）。
 */
export function FamilyDetail({
  models,
  histories,
  loading = false,
}: {
  models: StatusModel[];
  histories: Record<string, HistoryPoint[]>;
  /** 父级仍在取数：为空态判断提供一个「真的在加载」的依据，避免 spinner 长转 */
  loading?: boolean;
}) {
  const [detail, setDetail] = useState<ModelDetail | null>(null);
  // 本组件内加载「首个模型大图」的状态，与父级下发的 loading（心跳数据）区分开
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 大图的时间窗独立于下方模型列表的 window：用 cw（chart window）区分，
  // 避免切换大图窗口时连带改掉列表窗口（两者语义不同，见 useUrlState 说明）。
  const [chartState, updateChartState] = useUrlState<{ cw: string }>(
    { cw: '7d' },
    {
      cw: {
        serialize: (v) => (v === '7d' ? null : v),
        parse: (raw) =>
          raw && HISTORY_WINDOWS.some((w) => w.key === raw) ? raw : undefined,
      },
    },
  );
  const windowKey = chartState.cw as HistoryWindowKey;
  const setWindowKey = useCallback(
    (next: HistoryWindowKey) => updateChartState({ cw: next }),
    [updateChartState],
  );

  const first = models[0]?.model ?? null;
  const windowHours = HISTORY_WINDOWS.find((w) => w.key === windowKey)?.hours ?? 24;

  const loadOne = useCallback(async (model: string) => {
    setChartLoading(true);
    setError(null);
    try {
      setDetail(await fetchModelDetail(model));
    } catch (e) {
      setError(e instanceof Error ? e.message : '获取模型历史失败');
      setDetail(null);
    } finally {
      setChartLoading(false);
    }
  }, []);

  // 首个模型的趋势大图需要完整历史（overview 的 history 按 points 上限截断），
  // 单独取 /api/model 全量数据；其余模型沿用下发的 overview 历史。
  useEffect(() => {
    if (first) void loadOne(first);
  }, [first, loadOne]);

  const points = useMemo(
    () => (detail ? sliceHistory(detail.history, windowHours) : []),
    [detail, windowHours],
  );
  const span = detail ? historySpanHours(detail.history) : null;
  const note =
    windowKey === '7d' && span !== null && span < 160
      ? `数据源仅保留约 ${span.toFixed(1)} 天`
      : null;

  const slicedHistories = useMemo(() => {
    const out: Record<string, HistoryPoint[]> = {};
    for (const [k, v] of Object.entries(histories)) out[k] = sliceHistory(v, windowHours);
    return out;
  }, [histories, windowHours]);

  const windowLabel = HISTORY_WINDOWS.find((w) => w.key === windowKey)?.label ?? '';

  // 服务端快照里本组已无在测模型（模型全部下架 / 停用）：渲染显式空态，
  // 不再画空图表，也不能退回构建时的旧列表。
  if (models.length === 0) {
    return (
      <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-fd-border py-16 text-sm text-fd-muted-foreground">
        <CircleAlert aria-hidden="true" className="size-4 text-amber-600 dark:text-amber-400" />
        本组模型已下线
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-10">
      {/* 首个模型的趋势大图 */}
      <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-sm">{first ?? '暂无模型'}</h2>
          <div className="flex items-center gap-2">
            <WindowToggle value={windowKey} onSelect={setWindowKey} note={note} />
            {first && (
              <button
                type="button"
                onClick={() => void loadOne(first)}
                disabled={chartLoading}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none disabled:opacity-50"
              >
                <RefreshCw aria-hidden="true" className={`size-3.5 ${chartLoading ? 'animate-spin' : ''}`} />
                刷新
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          {chartLoading && !detail ? (
            <div className="flex h-[220px] items-center justify-center gap-2 text-sm text-fd-muted-foreground">
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              正在获取历史…
            </div>
          ) : error ? (
            <div className="flex h-[220px] items-center justify-center gap-2 text-sm text-amber-600 dark:text-amber-400">
              <CircleAlert aria-hidden="true" className="size-4" />
              {error}
            </div>
          ) : (
            <LatencyChart points={points} />
          )}
        </div>
      </section>

      {loading && Object.keys(histories).length === 0 && (
        <p className="flex items-center gap-2 text-sm text-fd-muted-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          正在加载各模型的心跳数据…
        </p>
      )}

      <ModelViews
        models={models}
        histories={slicedHistories}
        windowKey={windowKey}
        windowLabel={`最近 ${windowLabel}`}
      />
    </div>
  );
}
