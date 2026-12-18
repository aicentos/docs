import { Activity, CircleAlert } from 'lucide-react';
import type { Metadata } from 'next';
import { fetchStatusSnapshot, statusSiteUrl, type StatusSnapshot } from '@/lib/status';
import { siteConfig } from '@/lib/site';
import { statusOverviewMetadata, statusJsonLd } from '@/lib/status-seo';
import { StatusOverview } from '@/components/status/status-overview';

export const metadata: Metadata = statusOverviewMetadata();

/**
 * 构建时抓一份快照作为首屏内容，客户端挂载后自动切换为实时轮询。
 * 构建期取数失败不影响构建 —— 页面会退回纯客户端加载。
 *
 * 注意这里只抓快照、不抓历史点：总览页有 200+ 个模型，把历史点一并烘进 HTML
 * 会让首屏体积膨胀数倍，而历史点只是心跳条的装饰、对 SEO 无价值，交给客户端
 * 用同一个 /api/overview 取即可（挂载后立即填充，与改造前的行为一致）。
 */
async function getInitialSnapshot(): Promise<StatusSnapshot | null> {
  try {
    return await fetchStatusSnapshot(10_000);
  } catch (error) {
    console.warn(
      '[status] 构建时抓取状态失败，页面将在客户端加载：',
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

/** 界面上的说明性文案，与数据无关 */
export function StatusExplainer() {
  return (
    <section className="mt-14 rounded-2xl border border-fd-border bg-fd-card p-6 md:p-8">
      <h2 className="text-lg font-semibold">看懂这些指标</h2>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-medium">正常 / 延迟 / 故障</dt>
          <dd className="mt-1 text-fd-muted-foreground">
            单次响应耗时超过 12 秒记为「延迟」，请求失败记为「故障」。视频、图像类模型本身耗时较长，
            更容易落到「延迟」，属正常现象。
          </dd>
        </div>
        <div>
          <dt className="font-medium">可用率</dt>
          <dd className="mt-1 text-fd-muted-foreground">
            巡检周期内请求成功的比例，按 1 小时 / 24 小时 / 7 天三个窗口统计。
            95% 以上为绿、80% 以上为黄、低于 80% 为红。
          </dd>
        </div>
        <div>
          <dt className="font-medium">响应延迟与端点 PING</dt>
          <dd className="mt-1 text-fd-muted-foreground">
            响应延迟是完整耗时（含模型推理）；端点 PING 只测网络往返，
            可用来区分「网络不通」和「上游变慢」。没有数据的会显示 —。
          </dd>
        </div>
        <div>
          <dt className="font-medium">为什么模型数会变</dt>
          <dd className="mt-1 text-fd-muted-foreground">
            面板只列出当前在测的模型。连续多次巡检失败的模型会被自动禁用、暂时移出列表；
            上游下架的模型也不再显示。
          </dd>
        </div>
      </dl>
    </section>
  );
}

export default async function StatusPage() {
  const initial = await getInitialSnapshot();

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1200px] px-6 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(statusJsonLd()) }}
      />
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand">
          <Activity aria-hidden="true" className="size-4" />
          Live · 模型健康面板
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance md:text-4xl">
          模型状态监控
        </h1>
        <p className="mt-4 text-pretty text-fd-muted-foreground">
          {siteConfig.productName} 对在售模型做周期性巡检，记录可用性、响应延迟与端点可达性。
          下方只展示<strong className="font-medium text-fd-foreground">当前在测</strong>的模型，
          已停用、自动禁用与已下架的不在此列出。
        </p>
      </header>

      <StatusOverview initial={initial} />

      <StatusExplainer />

      <p className="mt-8 text-center text-xs text-fd-muted-foreground">
        数据来源{' '}
        <a
          href={statusSiteUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="text-brand underline-offset-4 hover:underline"
        >
          {statusSiteUrl.replace('https://', '')}
        </a>
        。若长时间无数据，请
        <CircleAlert aria-hidden="true" className="mx-1 inline size-3.5 align-[-2px]" />
        直接访问原站确认。
      </p>
    </main>
  );
}
