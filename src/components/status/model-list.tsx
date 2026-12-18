'use client';

import Link from '@/components/app-link';
import { ModelFamilyIcon } from '@/components/model-family-icon';
import type { HistoryPoint, HistoryWindowKey, StatusModel } from '@/lib/status';
import { HeartbeatBar, HeartbeatLegend } from './heartbeat';
import type { ViewMode } from './view-toggle';
import { STATE_ICON, STATE_META, formatLatency, formatUptime, uptimeTone } from './format';

/**
 * 模型的行 / 卡片组件，供总览页（model-views）与分组详情页（status-detail）共用。
 *
 * 两处原先各有一份几乎相同的实现，行为差异全部参数化：
 * - indicator：圆点（总览）还是状态图标（详情）
 * - showFamily：是否在心跳行显示所属系列
 * - windowLabel / footerNote：时间窗文案的位置（每行一条 vs 页脚统一一条）
 * 差异以 props 表达，而不是丢掉其中一方的功能。
 */

/**
 * 卡片可用率：跟随时间窗切换取值，避免选中「24 小时」却展示 7 天数据。
 * 24 小时窗对应 uptime24h，其余（7 天）对应 uptime7d。
 */
function uptimeOfWindow(
  model: StatusModel,
  windowKey: HistoryWindowKey,
): { label: string; value: number | null } {
  return windowKey === '24h'
    ? { label: '24 小时可用率', value: model.uptime24h }
    : { label: '7 天可用率', value: model.uptime7d };
}

/**
 * 模型详情页链接，带上当前时间窗。
 * 让「外层选了什么维度，点进详情就是什么维度」，而不是永远回落到默认值。
 */
function modelHref(model: string, windowKey: HistoryWindowKey): string {
  const base = `/status/model/${encodeURIComponent(model)}`;
  return windowKey === '7d' ? base : `${base}?window=${windowKey}`;
}

/** 卡片视图的一张卡 */
export function ModelCard({
  model,
  points,
  windowKey,
  windowLabel,
  indicator = 'dot',
}: {
  model: StatusModel;
  points: HistoryPoint[];
  windowKey: HistoryWindowKey;
  windowLabel: string;
  indicator?: 'dot' | 'icon';
}) {
  const meta = STATE_META[model.state];
  const Icon = STATE_ICON[model.state];
  const uptime = uptimeOfWindow(model, windowKey);

  return (
    <li className="flex flex-col rounded-2xl border border-fd-border bg-fd-card p-4">
      <div className="flex items-start justify-between gap-2">
        <Link
          href={modelHref(model.model, windowKey)}
          className="min-w-0 flex-1 rounded-sm focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
        >
          {indicator === 'icon' ? (
            <span className="flex min-w-0 items-center gap-2">
              <ModelFamilyIcon family={model.family} />
              <Icon aria-hidden="true" className={`size-4 shrink-0 ${meta.textClass}`} />
              <span className="truncate font-mono text-sm" title={model.model}>
                {model.model}
              </span>
            </span>
          ) : (
            <span className="flex min-w-0 items-center gap-2">
              <ModelFamilyIcon family={model.family} />
              <span className="truncate font-mono text-sm" title={model.model}>
                {model.model}
              </span>
            </span>
          )}
        </Link>
        <span className={`shrink-0 text-xs font-medium ${meta.textClass}`}>{meta.label}</span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-fd-muted-foreground">{uptime.label}</p>
          <p className={`mt-0.5 font-semibold tabular-nums ${uptimeTone(uptime.value)}`}>
            {formatUptime(uptime.value)}
          </p>
        </div>
        <div>
          <p className="text-fd-muted-foreground">响应延迟</p>
          <p className="mt-0.5 font-semibold tabular-nums">{formatLatency(model.latency)}</p>
        </div>
      </div>

      <div className="mt-3 border-t border-fd-border pt-3">
        <p className="mb-1.5 text-[11px] text-fd-muted-foreground">{windowLabel}</p>
        <HeartbeatBar points={points} slots={28} height="h-4" />
      </div>
    </li>
  );
}

/** 心跳条视图的一行（Uptime Kuma 风格） */
export function ModelHeartbeatRow({
  model,
  points,
  windowKey,
  showFamily = false,
  windowLabel,
}: {
  model: StatusModel;
  points: HistoryPoint[];
  windowKey: HistoryWindowKey;
  showFamily?: boolean;
  /** 传则每行渲染一条时间窗标签，不传则时间窗交由调用方在页脚统一展示 */
  windowLabel?: string;
}) {
  const meta = STATE_META[model.state];
  const uptime = uptimeOfWindow(model, windowKey);

  return (
    <li className="border-b border-fd-border px-2 py-3 last:border-0">
      {/* 移动端：名称一行、心跳条一行；sm 以上：名称 / 心跳条 / 可用率 三列 */}
      <div className="flex flex-col gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-center sm:gap-4">
        <div className="flex items-center justify-between gap-3 sm:block">
          <Link
            href={modelHref(model.model, windowKey)}
            className="min-w-0 rounded-sm focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
          >
            <span className="flex min-w-0 items-center gap-2">
              <ModelFamilyIcon family={model.family} />
              <span className="truncate font-mono text-sm" title={model.model}>
                {model.model}
              </span>
            </span>
            <span className="mt-0.5 block truncate text-xs text-fd-muted-foreground">
              <span className={meta.textClass}>{meta.label}</span> · {formatLatency(model.latency)}
              {showFamily && model.family ? ` · ${model.family}` : ''}
            </span>
          </Link>

          <span
            className={`shrink-0 text-sm font-medium tabular-nums sm:hidden ${uptimeTone(uptime.value)}`}
          >
            {formatUptime(uptime.value)}
          </span>
        </div>

        <div className="min-w-0">
          {windowLabel && <p className="mb-1 text-[11px] text-fd-muted-foreground">{windowLabel}</p>}
          <HeartbeatBar points={points} slots={40} height="h-5" />
        </div>

        <span
          className={`hidden shrink-0 text-sm font-medium tabular-nums sm:block ${uptimeTone(uptime.value)}`}
        >
          {formatUptime(uptime.value)}
        </span>
      </div>
    </li>
  );
}

/**
 * 两种视图（心跳条 / 卡片）的展示主体，不含筛选、搜索等外层交互。
 * 两处的 ModelViews 各自保留自己的取数与外壳，把渲染交给这里。
 */
export function ModelListBody({
  models,
  histories,
  mode,
  windowKey,
  windowLabel,
  showFamily = false,
  indicator = 'dot',
  windowLabelPerRow = false,
  footerNote,
}: {
  models: StatusModel[];
  histories: Record<string, HistoryPoint[]>;
  mode: ViewMode;
  /** 当前时间窗，决定卡片可用率展示 24 小时还是 7 天 */
  windowKey: HistoryWindowKey;
  windowLabel: string;
  showFamily?: boolean;
  indicator?: 'dot' | 'icon';
  /** 心跳行是否逐行显示时间窗标签 */
  windowLabelPerRow?: boolean;
  /** 心跳视图额外的页脚说明 */
  footerNote?: string;
}) {
  return (
    <>
      {mode === 'heartbeat' && (
        <>
          <div className="mt-4 rounded-2xl border border-fd-border bg-fd-card p-2">
            <ul>
              {models.map((model) => (
                <ModelHeartbeatRow
                  key={model.model}
                  model={model}
                  points={histories[model.model] ?? []}
                  windowKey={windowKey}
                  showFamily={showFamily}
                  windowLabel={windowLabelPerRow ? windowLabel : undefined}
                />
              ))}
            </ul>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <HeartbeatLegend />
            {footerNote && <span className="text-xs text-fd-muted-foreground">{footerNote}</span>}
          </div>
        </>
      )}

      {mode === 'card' && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {models.map((model) => (
            <ModelCard
              key={model.model}
              model={model}
              points={histories[model.model] ?? []}
              windowKey={windowKey}
              windowLabel={windowLabel}
              indicator={indicator}
            />
          ))}
        </ul>
      )}
    </>
  );
}
