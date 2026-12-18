import offlineModelNames from '@/lib/status-models.json';
import { notFound } from 'next/navigation';
import Link from '@/components/app-link';
import { ArrowLeft, Activity } from 'lucide-react';
import type { Metadata } from 'next';
import {
  fetchModelDetail,
  fetchPricingMap,
  fetchStatusSnapshot,
  type ModelPricing,
  type StatusModel,
} from '@/lib/status';
import { modelJsonLd, modelMetadata } from '@/lib/status-seo';
import { ModelDetailClient } from '@/components/status/model-detail-client';
import { StatusExplainer } from '../../page';

/**
 * 静态导出必须枚举非空路由。依次使用状态接口、定价接口和已知模型名称快照。
 * 离线名称来自上次成功导出的模型页面，仅用于生成路由，不代表模型仍在售或状态正常。
 */
export const dynamicParams = false;

function modelParams(names: readonly string[]) {
  return [...new Set(names.filter((name) => typeof name === 'string' && name.trim().length > 0))]
    .map((name) => ({ name }));
}

export async function generateStaticParams() {
  try {
    const snapshot = await fetchStatusSnapshot(15_000);
    const params = modelParams(snapshot.models.map((model) => model.model));
    if (params.length > 0) return params;
    console.warn('[status] 状态模型清单为空，回退到定价清单');
  } catch (error) {
    console.warn(
      '[status] 状态模型清单读取失败，回退到定价清单：',
      error instanceof Error ? error.message : error,
    );
  }

  try {
    const pricing = await fetchPricingMap(10_000);
    const params = modelParams([...pricing.keys()]);
    if (params.length > 0) return params;
    console.warn('[status] 定价模型清单为空，使用离线名称快照');
  } catch (error) {
    console.warn(
      '[status] 定价模型清单读取失败，使用离线名称快照：',
      error instanceof Error ? error.message : error,
    );
  }

  const params = modelParams(offlineModelNames);
  if (params.length === 0) {
    throw new Error('离线模型名称快照为空，无法生成静态模型路由');
  }
  return params;
}

/** 取模型详情，用于 metadata 与结构化数据。取数失败时返回 null。 */
async function getModelDetailSafe(name: string) {
  try {
    return await fetchModelDetail(name, 8_000);
  } catch {
    return null;
  }
}

/** 取主站定价元信息（厂商、标签、协议、计费方式）。取数失败返回 null。 */
async function getPricingSafe(name: string): Promise<ModelPricing | null> {
  try {
    const map = await fetchPricingMap(10_000);
    return map.get(name) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ name: string }>;
}): Promise<Metadata> {
  const { name } = await params;
  const modelName = decodeURIComponent(name);
  const [detail, pricing] = await Promise.all([
    getModelDetailSafe(modelName),
    getPricingSafe(modelName),
  ]);

  return modelMetadata(modelName, {
    pricing: pricing ?? (detail?.pricing?.description
      ? {
          modelName,
          vendor: '',
          description: detail.pricing.description,
          tags: [],
          endpoints: [],
          groups: [],
          billing: 'token',
          modelRatio: null,
          completionRatio: null,
          modelPrice: null,
        }
      : null),
    family: detail?.monitor.family,
  });
}

async function getModel(name: string): Promise<StatusModel | null> {
  try {
    const snapshot = await fetchStatusSnapshot(10_000);
    return snapshot.models.find((m) => m.model === name) ?? null;
  } catch {
    return null;
  }
}

export default async function ModelPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const modelName = decodeURIComponent(name);
  const [model, detail, pricing] = await Promise.all([
    getModel(modelName),
    getModelDetailSafe(modelName),
    getPricingSafe(modelName),
  ]);

  // 构建时取数失败时仍渲染页面，由客户端拉取实时状态
  const fallback: StatusModel = {
    model: modelName,
    family: detail?.monitor.family ?? '',
    state: 'ok',
    ok: true,
    uptime1h: null,
    uptime24h: null,
    uptime7d: null,
    latency: null,
    ping: null,
    failStreak: 0,
  };

  if (!modelName) notFound();
  const target = model ?? fallback;
  const description = pricing?.description ?? detail?.pricing?.description;

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1200px] px-6 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            modelJsonLd(modelName, { pricing, family: target.family }),
          ),
        }}
      />

      <nav className="flex items-center gap-2 text-sm text-fd-muted-foreground">
        <Link
          href="/status"
          className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          模型状态监控
        </Link>
      </nav>

      <header className="mt-6">
        <div className="flex items-center gap-2 text-sm font-medium text-brand">
          <Activity aria-hidden="true" className="size-4" />
          模型详情
        </div>
        <h1 className="mt-3 font-mono text-2xl font-bold tracking-tight break-all md:text-3xl">
          {modelName}
        </h1>
        {description && (
          <p className="mt-3 max-w-3xl text-pretty text-fd-muted-foreground">{description}</p>
        )}
        {target.family && (
          <p className="mt-2 text-sm text-fd-muted-foreground">
            所属系列：
            <Link
              href={`/status/${target.family}`}
              className="text-brand underline-offset-4 hover:underline"
            >
              {target.family}
            </Link>
          </p>
        )}
      </header>

      <ModelDetailClient model={target} />

      <StatusExplainer />
    </main>
  );
}
