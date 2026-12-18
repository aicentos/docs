import type { Metadata } from 'next';
import Image from 'next/image';
import Link from '@/components/app-link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import centfoxIcon from '../../public/centfox.png';
import { siteConfig } from '@/lib/site';
import { machineResourceTypes } from '@/lib/machine-resources';
import { SiteFooter } from '@/components/site-footer';
import { LiveMetricCell, MetricTile } from '@/components/live-status-badge';
import { getPlatformStats, getTopVendors } from '@/lib/platform-stats';
import { fmt, homeCopy } from '@/lib/home-copy';
import { docAlternates, localePath, OG_LOCALE, type Locale } from '@/lib/i18n';
import { CodeWindow } from '@/components/home/code-window';
import { HeroClientIcons, HeroFlowLines } from '@/components/home/hero-ambient';
import { getHeroCodeTabs } from '@/components/home/code-samples';
import { ButtonLink, container } from '@/components/home/primitives';
import { SiteStructuredData } from '@/components/doc-structured-data';
import { ChainSection, StepsSection } from '@/components/home/platform-sections';
import { SecuritySection, StabilitySection } from '@/components/home/assurance-sections';
import { BottomCta, ClientsSection, DocsSection, EnterpriseSection } from '@/components/home/trust-sections';

const HERO_POINT_PATHS = [
  '/enterprise/pool-verification',
  '/enterprise/security-compliance',
  '/enterprise',
] as const;

export async function homeMetadata(lang: Locale): Promise<Metadata> {
  const t = homeCopy(lang);
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: {
      canonical: localePath(lang, '/'),
      languages: docAlternates([]),
      types: {
        'application/rss+xml': [{ url: localePath(lang, '/rss.xml'), title: `${siteConfig.productName} RSS` }],
        ...machineResourceTypes(lang),
      },
    },
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      title: t.metaTitle,
      description: t.metaDescription,
      url: localePath(lang, '/'),
      locale: OG_LOCALE[lang],
      images: [{ url: '/og-image.png', width: 1200, height: 630, type: 'image/png', alt: siteConfig.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t.metaTitle,
      description: t.metaDescription,
      images: [{ url: '/og-image.png', width: 1200, height: 630, type: 'image/png', alt: t.metaTitle }],
    },
  };
}

/**
 * 首页正文。zh 由根分组承载，其余语言由 [lang] 分组承载，
 * 文案来自 homeCopy(lang)，站内链接经 localePath 加语言前缀。
 *
 * 版式参照企业站的编辑式排版：左文右码的 Hero、深色数据条、细线分栏的
 * 编号区块。各区块在 components/home/ 下，这里只负责取数与编排。
 */
export async function HomePage({ lang }: { lang: Locale }) {
  const [stats, providers, codeTabs] = await Promise.all([
    getPlatformStats(),
    getTopVendors(),
    getHeroCodeTabs(),
  ]);
  const t = homeCopy(lang);

  return (
    <>
      {/* 站点级结构化数据按当前语言输出，URL / inLanguage 跟随语言版本 */}
      <SiteStructuredData lang={lang} />
      <link rel="describedby" type="text/plain" href={localePath(lang, '/llms.txt')} />
      <main className="home-motion flex flex-1 flex-col">
        {/* ═══ Hero：左侧主张与行动，右侧可切换、可复制的接入代码 ═══ */}
        <section className="home-hero border-b border-fd-border">
          <HeroFlowLines />
          <div className={`${container} home-hero-content grid items-center gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-10`}>
            <div className="home-enter lg:col-span-6">
              {/* 构建时快照数字不配 LIVE 宣称（06 篇 H-9）：真实实时状态
                  由代码窗口下方的巡检徽标（客户端取数）承担 */}
              <Link
                href={localePath(lang, '/billing/models-list')}
                className="inline-flex items-center gap-2 rounded-md border border-fd-border bg-fd-card px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
              >
                <span aria-hidden="true" className="size-1.5 bg-brand" />
                {fmt(t.badgeStats, { models: stats.models, vendors: stats.vendors })}
              </Link>

              <h1 className="mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-[4rem]">
                {t.heroTitleTop}
                <br />
                <span className="text-brand">{t.heroTitleGradient}</span>
              </h1>

              <p className="mt-6 max-w-xl text-pretty text-fd-muted-foreground md:text-lg">
                {t.heroDescription}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  href="https://aicentos.com/sign-up?aff=Yk78"
                  external
                  sponsored
                  variant="primary"
                  arrow
                >
                  {t.ctaPrimary}
                </ButtonLink>
                <ButtonLink href={localePath(lang, '/quickstart')} variant="secondary">
                  {t.ctaSecondary}
                </ButtonLink>
              </div>

              {/* Centfox 卡片：桌面端 + Web 远程入口（旧预览版式恢复） */}
              <section className="mt-6 flex max-w-xl items-start gap-3 rounded-xl border border-brand/25 bg-brand/5 p-4">
                <Image src={centfoxIcon} alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                    <h2 className="text-lg font-bold">Centfox</h2>
                    <a
                      href="https://app.centfox.aicentos.com/"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 rounded-md bg-brand px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 dark:text-zinc-950"
                    >
                      {t.centfoxCard.web}
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                    <Link
                      href={localePath(lang, '/centfox')}
                      className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                    >
                      {t.centfoxCard.guide}
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </Link>
                    <a
                      href="https://centfox.aicentos.com/"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                    >
                      {t.centfoxCard.site}
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </a>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-fd-muted-foreground">{t.centfoxCard.description}</p>
                </div>
              </section>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fd-muted-foreground">
                {t.heroPoints.map((point, index) => (
                  <li key={point}>
                    <Link href={localePath(lang, HERO_POINT_PATHS[index])} className="inline-flex items-center gap-2 rounded-sm hover:text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none">
                      <Check aria-hidden="true" className="size-4 shrink-0 text-brand" />
                      {point}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="home-enter home-enter-delayed min-w-0 lg:col-span-6">
              <HeroClientIcons lang={lang} />
              <CodeWindow tabs={codeTabs} label={t.codeAria} copyLabel={t.copyLabel} copiedLabel={t.copiedLabel} />
              {/* 嵌入主站时取数失败，连同徽标容器和间距一起移除。 */}
              {/* <StatusVisibility>
                <Link href="/status" className="mt-4 inline-flex items-center gap-2 rounded-sm text-sm text-fd-muted-foreground hover:text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none">
                  <LiveStatusBadge lang={lang} variant="text" fallbackText={t.inspectionBadge} />
                </Link>
              </StatusVisibility> */}
            </div>
          </div>
        </section>

        {/* ═══ 数据条：前两格是构建时的规模快照；后两格（可用率/延迟）由
            LiveMetricCell 在客户端从共享的 status 快照计算，嵌入主站失败时隐藏 ═══ */}
        <section className="bg-ink">
          <h2 className="sr-only">{t.metricsSrTitle}</h2>
          <div className={container}>
            <dl className="grid grid-cols-2 gap-px bg-white/10 md:grid-cols-none md:auto-cols-fr md:grid-flow-col">
              <MetricTile
                label={t.metricsLabels[0]}
                value={String(stats.models)}
                href={localePath(lang, '/billing/models-list')}
              />
              <MetricTile
                label={t.metricsLabels[1]}
                value={String(stats.vendors)}
                href={localePath(lang, '/billing/models-list')}
              />
              <LiveMetricCell label={t.metricsLabels[2]} kind="uptime" href="/status" />
              <LiveMetricCell label={t.metricsLabels[3]} kind="latency" href="/status" />
            </dl>
          </div>
        </section>

        {/* 企业叙事：先讲稳定与安全（附可核查的证据），再讲架构、合作与接入 */}
        <StabilitySection t={t} lang={lang} />
        <SecuritySection t={t} lang={lang} />
        <ChainSection t={t} providers={providers} lang={lang} />
        <EnterpriseSection t={t} lang={lang} />
        <StepsSection t={t} lang={lang} />
        <ClientsSection t={t} lang={lang} />
        <DocsSection t={t} lang={lang} />
        <BottomCta t={t} lang={lang} />
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
