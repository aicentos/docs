import { ArrowUpRight, Fingerprint, KeyRound, Lock, ScrollText, ServerCog, ShieldCheck } from 'lucide-react';
import { LiveStatusBadge, StatusVisibility } from '@/components/live-status-badge';
import Link from '@/components/app-link';
import type { HomeCopy } from '@/lib/home-copy';
import { localePath, type Locale } from '@/lib/i18n';
import { StatusMatrix } from './status-matrix';
import { container, Eyebrow, narrowHeadingClass, Phrases, SectionIntro, TextLink } from './primitives';

const pad = (n: number) => String(n).padStart(2, '0');

/** 平台实时页面入口，与 t.panels 按下标对应。均为站外链接 */
const PANELS = [
  { href: 'https://status.aicentos.com/', live: true },
  { href: 'https://aicentos.com/pricing', live: false },
  { href: 'https://aicentos.com/rankings?period=today', live: false },
] as const;

/**
 * 稳定性：左侧四条故障转移机制（内容与 content/enterprise/pool-verification.mdx 一致），
 * 右侧真实巡检点阵作为证据，下方一排平台实时页面入口。
 */
export function StabilitySection({ t, lang }: { t: HomeCopy; lang: Locale }) {
  return (
    <section className="border-y border-fd-border bg-fd-card py-20 md:py-28">
      <div className={`${container} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-5">
          <Eyebrow>{t.stabilityEyebrow}</Eyebrow>
          <h2 className={narrowHeadingClass}>
            <Phrases text={t.stabilityTitle} />
          </h2>
          <p className="mt-5 text-pretty text-fd-muted-foreground md:text-lg">{t.stabilityDescription}</p>

          <ol className="mt-10 border-t border-fd-foreground/80">
            {t.stabilityItems.map((item, index) => (
              <li key={item.title} className="border-b border-fd-border">
                <Link href={localePath(lang, '/enterprise/pool-verification')} className="group grid grid-cols-[2.5rem_1fr] gap-x-3 rounded-sm py-5 transition-colors hover:bg-fd-accent/30 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none">
                  <span className="font-mono text-sm text-brand">{pad(index + 1)}</span>
                  <div>
                    <h3 className="font-semibold group-hover:text-brand">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-fd-muted-foreground">{item.description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <TextLink href={localePath(lang, '/enterprise/pool-verification')}>{t.stabilityCta}</TextLink>
          </div>
        </div>

        {/* 大屏右栏吸顶：左侧四条机制比右栏长，读的时候证据（点阵）始终在视野里。
            top 让出首页导航（h-14）与平台 iframe 顶栏偏移 */}
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--iframe-top-offset)_+_5rem)] lg:col-span-7 lg:self-start">
          <StatusVisibility>
            <StatusMatrix
              // /status 监控页本期仅中文，不加语言前缀
              href="/status"
              copy={{
                title: t.matrixTitle,
                hint: t.matrixHint,
                legend: t.matrixLegend,
                loading: t.matrixLoading,
                unavailable: t.matrixUnavailable,
                cta: t.matrixCta,
              }}
            />
            <p className="mt-3 text-xs text-fd-muted-foreground">{t.stabilityNote}</p>
          </StatusVisibility>

          <ul className="mt-8 grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border sm:grid-cols-3">
            {PANELS.map((panel, index) => {
              const copy = t.panels[index];
              return (
                <li key={panel.href} className="bg-fd-background">
                  <a
                    href={panel.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex h-full flex-col p-5 transition-colors hover:bg-fd-accent/40 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset"
                  >
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
                      <span className="whitespace-nowrap">{copy.title}</span>
                      {panel.live && (
                        <StatusVisibility>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            <LiveStatusBadge lang={lang} variant="pill" fallbackText="LIVE" />
                          </span>
                        </StatusVisibility>
                      )}
                    </span>
                    <span className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">{copy.description}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-brand">
                      {copy.cta}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** 与 t.securityItems 按下标对应 */
const SECURITY_ICONS = [Lock, ScrollText, KeyRound, Fingerprint, ShieldCheck, ServerCog];
const SECURITY_PATHS = [
  '/enterprise/security-compliance',
  '/enterprise/security-compliance',
  '/enterprise/security-compliance',
  '/enterprise/usage-audit',
  '/enterprise/security-compliance',
  '/enterprise/deployment',
] as const;

/**
 * 安全性：六条做法（内容与 content/enterprise/security-compliance.mdx 一致），
 * 末尾一句边界声明——不是端到端加密，这点要说清楚。
 */
export function SecuritySection({ t, lang }: { t: HomeCopy; lang: Locale }) {
  return (
    <section className="py-20 md:py-28">
      <div className={container}>
        <SectionIntro
          eyebrow={t.securityEyebrow}
          title={t.securityTitle}
          description={t.securityDescription}
          action={<TextLink href={localePath(lang, '/enterprise/security-compliance')}>{t.securityCta}</TextLink>}
        />

        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
          {t.securityItems.map((item, index) => {
            const Icon = SECURITY_ICONS[index];
            return (
              <li key={item.title} className="bg-fd-background">
                <Link
                  href={localePath(lang, SECURITY_PATHS[index])}
                  className="home-card block h-full p-6 transition-colors hover:bg-fd-accent/40 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset md:p-7"
                >
                  <Icon aria-hidden="true" className="size-5 text-brand" />
                  <h3 className="mt-5 font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">{item.description}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
