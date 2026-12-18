import { notFound } from 'next/navigation';
import Link from '@/components/app-link';
import { ArrowLeft, Activity } from 'lucide-react';
import type { Metadata } from 'next';
import {
  FAMILY_LABELS,
  FAMILY_ORDER,
  fetchOverview,
  familyLabelOf,
  type HistoryPoint,
  type StatusModel,
} from '@/lib/status';
import { familyMetadata, familyJsonLd } from '@/lib/status-seo';
import { FamilyDetailClient } from '@/components/status/status-detail';
import { StatusExplainer } from '../page';

/**
 * 生成分组页的静态参数。用构建时快照拿到当前有哪些系列；
 * 取数失败时退回已知系列列表，保证路由不会整批缺失。
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const data = await fetchOverview(24, 1, 10_000);
    const families = [...new Set(data.snapshot.families.map((family) => family.key))]
      .filter((key) => FAMILY_ORDER.includes(key));
    if (families.length > 0) return families.map((fam) => ({ fam }));
  } catch {
    // 请求失败与有效的空列表都退回本地已知系列。
  }
  return FAMILY_ORDER.map((fam) => ({ fam }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ fam: string }>;
}): Promise<Metadata> {
  const { fam } = await params;
  let modelCount: number | undefined;
  try {
    const data = await fetchOverview(24, 1, 8_000);
    modelCount = data.snapshot.families.find((f) => f.key === fam)?.models.length;
  } catch {
    // 取数失败时省略模型数量，不影响 metadata 生成
  }
  return familyMetadata(fam, modelCount);
}

/** 取本组模型与它们的 7 天历史点（各模型 300 点上限，与 /api/model 一致） */
async function getFamilyData(
  fam: string,
): Promise<{ models: StatusModel[]; histories: Record<string, HistoryPoint[]> } | null> {
  try {
    const data = await fetchOverview(168, 300, 10_000);
    const models = data.snapshot.families.find((f) => f.key === fam)?.models ?? [];
    const histories: Record<string, HistoryPoint[]> = {};
    for (const m of models) {
      const points = data.histories[m.model];
      if (points) histories[m.model] = points;
    }
    return { models, histories };
  } catch (error) {
    console.warn(
      `[status] ${fam} 系列快照读取失败，页面将在客户端加载：`,
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

export default async function FamilyPage({ params }: { params: Promise<{ fam: string }> }) {
  const { fam } = await params;
  const label = familyLabelOf(fam);

  // 未知系列名直接 404，避免出现空页面
  if (!FAMILY_LABELS[fam] && !FAMILY_ORDER.includes(fam)) notFound();

  const initial = await getFamilyData(fam);
  const { models, histories } = initial ?? { models: [], histories: {} };

  const counts = models.reduce(
    (acc, m) => {
      acc[m.state] += 1;
      return acc;
    },
    { ok: 0, warn: 0, bad: 0 },
  );

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1200px] px-6 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(familyJsonLd(fam, models.map((m) => m.model))),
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
          {label}
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{label} 模型状态</h1>
        {models.length > 0 ? (
          <p className="mt-4 text-fd-muted-foreground">
            共 {models.length} 个在测模型：
            <span className="text-emerald-600 dark:text-emerald-400"> {counts.ok} 正常</span>、
            <span className="text-amber-600 dark:text-amber-400"> {counts.warn} 延迟</span>、
            <span className="text-rose-600 dark:text-rose-400"> {counts.bad} 故障</span>。
            点击任意模型查看它的历史趋势。
          </p>
        ) : (
          <p className="mt-4 text-fd-muted-foreground">
            构建时未取得本系列的模型状态，请查看下方实时数据。
          </p>
        )}
      </header>

      <FamilyDetailClient fam={fam} initialModels={models} initialHistories={histories} />

      <StatusExplainer />
    </main>
  );
}
