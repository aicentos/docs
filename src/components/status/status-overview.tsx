'use client';

import { useEffect } from 'react';
import Link from '@/components/app-link';
import { ModelFamilyIcon } from '@/components/model-family-icon';
import { useUrlState } from './use-url-state';
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  CircleMinus,
  Loader2,
  RefreshCw,
  Clock,
} from 'lucide-react';
import type { StatusSnapshot } from '@/lib/status';
import { statusSiteUrl } from '@/lib/status';
import { useStatusOverview } from './use-status';
import { ModelViews } from './model-views';
import {
  STATE_META,
  familyOverall,
  formatLatency,
  formatUptime,
  uptimeTone,
  formatRelative,
} from './format';

const OVERALL_ICON = {
  ok: CircleCheck,
  warn: CircleMinus,
  bad: CircleAlert,
} as const;

const OVERALL_CLASS = {
  ok: 'text-emerald-600 dark:text-emerald-400',
  warn: 'text-amber-600 dark:text-amber-400',
  bad: 'text-rose-600 dark:text-rose-400',
} as const;

/** 总览面板随整体状态着色：绿=全部正常、琥珀=有延迟、玫红=有故障 */
const OVERALL_PANEL = {
  ok: 'border-emerald-500/25 bg-emerald-500/[0.04]',
  warn: 'border-amber-500/25 bg-amber-500/[0.04]',
  bad: 'border-rose-500/25 bg-rose-500/[0.04]',
} as const;

type Dimension = 'provider' | 'model';

const MODEL_QUERY_KEYS = ['view', 'window', 'filter', 'q'];

const DIMENSIONS = [
  { key: 'provider', label: '供应商维度' },
  { key: 'model', label: '模型维度' },
] as const;

/** 构建时快照，作为首屏渲染内容，避免客户端加载前的空白 */
export function StatusOverview({ initial }: { initial: StatusSnapshot | null }) {
  const { snapshot, histories, error, loading, refresh } = useStatusOverview(initial);
  const data = snapshot ?? initial;
  const [{ dimension }, setDimension] = useUrlState<{ dimension: Dimension }>(
    { dimension: 'provider' },
    {
      dimension: {
        // 显式保留供应商选择，避免已有模型筛选参数覆盖用户选择。
        serialize: (value) => value,
        parse: (raw, params) => {
          if (raw === 'provider' || raw === 'model') return raw;
          if (raw !== null) return 'provider';
          // 兼容此前分享的模型筛选链接。
          return MODEL_QUERY_KEYS.some((key) => params.has(key))
            ? 'model'
            : 'provider';
        },
      },
    },
  );

  useEffect(() => {
    const preserveLegacyModelView = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.has('dimension') || !MODEL_QUERY_KEYS.some((key) => params.has(key))) return;

      // 旧筛选链接补全维度，清空筛选后刷新仍然展示模型。
      setDimension({ dimension: 'model' });
    };

    preserveLegacyModelView();
    window.addEventListener('popstate', preserveLegacyModelView);
    return () => window.removeEventListener('popstate', preserveLegacyModelView);
  }, [setDimension]);

  if (!data) {
    return (
      <div className="mt-10 flex items-center justify-center gap-2 rounded-2xl border border-fd-border bg-fd-card py-16 text-fd-muted-foreground">
        {loading ? (
          <>
            <Loader2 aria-hidden="true" className="size-5 animate-spin" />
            正在获取监控数据…
          </>
        ) : (
          <>
            <CircleAlert aria-hidden="true" className="size-5 text-amber-600" />
            {error ?? '暂时无法获取监控数据'}
          </>
        )}
      </div>
    );
  }

  const OverallIcon = OVERALL_ICON[data.overall.key];

  return (
    <>
      {/* 总览 */}
      <section className="mt-10">
        <div
          className={`relative flex flex-col gap-5 overflow-hidden rounded-2xl border p-5 md:flex-row md:items-center md:justify-between md:gap-6 md:p-6 ${OVERALL_PANEL[data.overall.key]}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-0 size-56 rounded-full bg-[radial-gradient(circle,var(--color-brand),transparent_70%)] opacity-10 blur-2xl"
          />
          <div className="flex items-center gap-3">
            <OverallIcon
              aria-hidden="true"
              className={`size-9 shrink-0 ${OVERALL_CLASS[data.overall.key]}`}
            />
            <div>
              <p className="flex items-center gap-2 text-lg font-semibold">
                {data.overall.text}
                <span className="relative flex size-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
              </p>
              <p className="text-sm text-fd-muted-foreground">
                共 {data.models.length} 个模型在测
                {data.intervalSeconds ? ` · 每 ${Math.round(data.intervalSeconds / 60)} 分钟轮询` : ''}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-4 md:flex md:gap-8">
            {(['ok', 'warn', 'bad'] as const).map((key) => (
              <div key={key} className="text-center">
                <dd className={`text-3xl font-bold tabular-nums ${STATE_META[key].textClass}`}>
                  {data.counts[key]}
                </dd>
                <dt className="mt-1 text-xs text-fd-muted-foreground">{STATE_META[key].label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-fd-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5" />
            最后检测 {formatRelative(data.lastRun)}
          </span>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </button>
          {error && <span className="text-amber-600 dark:text-amber-400">{error}</span>}
        </div>
      </section>

      <div role="group" aria-label="监控维度" className="mt-10 flex flex-wrap gap-2">
        {DIMENSIONS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={dimension === item.key}
            aria-controls={`status-${item.key}-panel`}
            onClick={() => setDimension({ dimension: item.key })}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
              dimension === item.key
                ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 按品牌系列汇总，不将模型数量误记为供应商数量。 */}
      <section id="status-provider-panel" hidden={dimension !== 'provider'} className="mt-6">
        <h2 className="text-lg font-semibold">供应商状态</h2>
        <p className="mt-1 mb-4 text-sm text-fd-muted-foreground">
          按模型品牌系列汇总，展示旗下在测模型的状态与 7 天可用率。
        </p>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.families.map((family) => {
            const state = familyOverall(family.counts);
            const Icon = OVERALL_ICON[state];
            const top = family.models.slice(0, 3);

            return (
              <li key={family.key}>
                <Link
                  href={`/status/${family.key}`}
                  className="group flex h-full flex-col rounded-2xl border border-fd-border bg-fd-card p-5 transition-all duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-semibold">
                      <ModelFamilyIcon family={family.key} />
                      {family.label}
                    </h3>
                    <span className="text-xs text-fd-muted-foreground tabular-nums">
                      {family.models.length} 个模型
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <Icon aria-hidden="true" className={`size-4 shrink-0 ${OVERALL_CLASS[state]}`} />
                    {(['ok', 'warn', 'bad'] as const).map((key) =>
                      family.counts[key] > 0 ? (
                        <span key={key} className="tabular-nums">
                          <span className={STATE_META[key].textClass}>{family.counts[key]}</span>
                          <span className="ml-1 text-fd-muted-foreground">
                            {STATE_META[key].label}
                          </span>
                        </span>
                      ) : null,
                    )}
                    <span className={`ml-auto font-medium tabular-nums ${uptimeTone(family.uptime7d)}`}>
                      7 天 {formatUptime(family.uptime7d)}
                    </span>
                  </div>

                  {/* 7 天可用率进度条，一眼看出各系列健康度 */}
                  {family.uptime7d !== null && (
                    <div
                      aria-hidden="true"
                      className="mt-3 h-1 overflow-hidden rounded-full bg-fd-muted"
                    >
                      <span
                        className={`block h-full rounded-full transition-[width] duration-500 ${
                          family.uptime7d >= 95
                            ? 'bg-emerald-500'
                            : family.uptime7d >= 80
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, family.uptime7d))}%` }}
                      />
                    </div>
                  )}

                  <ul className="mt-4 space-y-1.5 border-t border-fd-border pt-4 text-sm">
                    {top.map((model) => (
                      <li key={model.model} className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className={`size-1.5 shrink-0 rounded-full ${STATE_META[model.state].dotClass}`}
                          />
                          <span className="truncate font-mono text-xs" title={model.model}>
                            {model.model}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-fd-muted-foreground tabular-nums">
                          {formatLatency(model.latency)}
                        </span>
                      </li>
                    ))}
                    {family.models.length > top.length && (
                      <li className="pt-1 text-xs text-fd-muted-foreground">
                        还有 {family.models.length - top.length} 个…
                      </li>
                    )}
                  </ul>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand">
                    查看详情
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 隐藏时保留筛选组件状态，两种维度共用一次取数。 */}
      <div id="status-model-panel" hidden={dimension !== 'model'} className="mt-6">
        <ModelViews
          models={data.models}
          histories={histories}
          loading={loading}
          showFamily
          heading="全部在测模型"
        />
      </div>

      <p className="mt-8 text-center text-sm text-fd-muted-foreground">
        数据实时来自{' '}
        <a
          href={statusSiteUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="text-brand underline-offset-4 hover:underline"
        >
          {statusSiteUrl.replace('https://', '')}
        </a>
        ，{data.intervalSeconds ? `每 ${Math.round(data.intervalSeconds / 60)} 分钟自动刷新` : '自动刷新'}。
      </p>
    </>
  );
}
