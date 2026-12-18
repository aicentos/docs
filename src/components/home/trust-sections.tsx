import { ArrowRight, Blocks, Braces, Sparkles, Wrench } from 'lucide-react';
import Link from '@/components/app-link';
import { countClientGuides, getClientEntries } from '@/lib/client-guides';
import { fmt, type HomeCopy } from '@/lib/home-copy';
import { localePath, type Locale } from '@/lib/i18n';
import { ButtonLink, container, SectionIntro, TextLink } from './primitives';

/**
 * 企业关切对照表的「自行验证」链接，与 enterpriseRows 按下标对应。
 * 内容与 content/enterprise/index.mdx 的「企业最关心的事」一致；
 * /status 监控页本期仅中文，不加语言前缀。
 */
const ENTERPRISE_LINKS = [
  { href: '/status', localized: false },
  { href: '/billing/official-pricing', localized: true },
  { href: '/enterprise/billing-contract', localized: true },
  { href: '/enterprise/deployment', localized: true },
] as const;

/** 企业关切：关心的事 / 我们的做法 / 自行验证，三列细线表格 */
export function EnterpriseSection({ t, lang }: { t: HomeCopy; lang: Locale }) {
  return (
    <section className="border-y border-fd-border bg-fd-card py-20 md:py-28">
      <div className={container}>
        <SectionIntro
          eyebrow={t.enterpriseEyebrow}
          title={t.enterpriseTitle}
          description={t.enterpriseDescription}
          action={<TextLink href={localePath(lang, '/enterprise')}>{t.enterpriseCta}</TextLink>}
        />

        <div className="mt-12 md:mt-16">
          {/* 表头只在宽屏出现；窄屏每行自上而下堆叠，单独读也完整，故对读屏隐藏 */}
          <div
            aria-hidden="true"
            className="hidden grid-cols-12 gap-8 border-b border-fd-foreground/80 pb-3 text-xs font-medium text-fd-muted-foreground md:grid"
          >
            <span className="col-span-3">{t.enterpriseHeaders[0]}</span>
            <span className="col-span-6">{t.enterpriseHeaders[1]}</span>
            <span className="col-span-3">{t.enterpriseHeaders[2]}</span>
          </div>
          <ul className="border-t border-fd-foreground/80 md:border-t-0">
            {t.enterpriseRows.map((row, index) => {
              const link = ENTERPRISE_LINKS[index];
              return (
                <li key={row.concern} className="border-b border-fd-border">
                  <Link href={link.localized ? localePath(lang, link.href) : link.href} className="group grid gap-2 rounded-sm py-6 transition-colors hover:bg-fd-accent/30 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none md:grid-cols-12 md:gap-8">
                    <h3 className="font-semibold group-hover:text-brand md:col-span-3">{row.concern}</h3>
                    <p className="text-fd-muted-foreground md:col-span-6">{row.answer}</p>
                    <div className="md:col-span-3">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                        {row.proof}
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** 客户端墙展示的教程（按常用程度排序，数量取 2/3/6 列都能排满的 24 个） */
const FEATURED_CLIENTS = [
  'claude-code',
  'codex',
  'cursor',
  'copilot',
  'gemini-cli',
  'cline',
  'roo-code',
  'kilo-code',
  'trae',
  'opencode',
  'zed-agent',
  'warp',
  'kiro',
  'qwen',
  'antigravity',
  'droid',
  'goose',
  'openclaw',
  'grok-cli',
  'devin-cli',
  'cherry-studio',
  'mimo-code',
  'zcode',
  'codebuff',
];

/** 客户端生态：{count} 为 content/clients 下的教程总数；标题与图标取自各教程页 frontmatter */
export function ClientsSection({ t, lang }: { t: HomeCopy; lang: Locale }) {
  const count = countClientGuides();
  const clients = getClientEntries(FEATURED_CLIENTS, lang);

  return (
    <section className="py-20 md:py-28">
      <div className={container}>
        <SectionIntro
          eyebrow={t.clientsEyebrow}
          title={t.clientsTitle}
          description={fmt(t.clientsDescription, { count })}
          action={
            <TextLink href={localePath(lang, '/clients/claude-code')}>{fmt(t.clientsCta, { count })}</TextLink>
          }
        />

        <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border sm:grid-cols-3 md:mt-16 lg:grid-cols-6">
          {clients.map((client) => (
            <li key={client.slug} className="bg-fd-background">
              <Link
                href={localePath(lang, `/clients/${client.slug}`)}
                className="home-card flex h-full items-center gap-3 px-4 py-3.5 text-sm font-medium transition-colors hover:bg-fd-card focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset"
              >
                {client.icon?.startsWith('/') && (
                  // 静态导出下 images.unoptimized，next/image 没有优化可做，原生 img 即可
                  <img
                    src={client.icon}
                    alt=""
                    width={24}
                    height={24}
                    loading="lazy"
                    decoding="async"
                    className="size-6 shrink-0 rounded-md object-contain"
                  />
                )}
                <span className="truncate">{client.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * 首页的文档入口，与 t.docEntries 按下标对应。href 一律用**真实路由**
 * （不带语言前缀，渲染时经 localePath 拼接）：
 * - 接口文档在 `/api/chat/...`，`/chat/...` 只有 `/docs/chat → /api/chat` 一条重定向，
 *   并不是同一路径；
 * - 客户端页在 `/clients/xxx`，`_redirects` 里的 `/xxx → /clients/xxx` 别名只配了
 *   无前缀版本，`/en/xxx` 这类带语言前缀的地址会直接 404。
 */
const DOC_ENTRIES = [
  { icon: Blocks, href: '/quickstart' },
  { icon: Braces, href: '/billing/models-list' },
  { icon: Wrench, href: '/api/chat/openai/chat-completions' },
  { icon: Sparkles, href: '/clients/claude-code' },
];

/** 文档入口：四格细线网格 */
export function DocsSection({ t, lang }: { t: HomeCopy; lang: Locale }) {
  return (
    <section className="border-t border-fd-border bg-fd-card py-20 md:py-24">
      <div className={container}>
        <SectionIntro eyebrow={t.docsEyebrow} title={t.docsTitle} description={t.docsDescription} />

        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {DOC_ENTRIES.map((entry, index) => {
            const copy = t.docEntries[index];
            return (
              <li key={entry.href} className="bg-fd-background">
                <Link
                  href={localePath(lang, entry.href)}
                  className="home-card group flex h-full flex-col p-6 transition-colors hover:bg-fd-accent/40 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset"
                >
                  <entry.icon aria-hidden="true" className="size-5 text-brand" />
                  <h3 className="mt-6 flex items-center gap-1 font-semibold">
                    {copy.title}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </h3>
                  <p className="mt-1.5 text-sm text-fd-muted-foreground">{copy.description}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** 底部行动区：深色色带，与数据条呼应。主按钮进控制台，次按钮进企业级服务 */
export function BottomCta({ t, lang }: { t: HomeCopy; lang: Locale }) {
  return (
    <section className="bg-ink text-white">
      <div className={`${container} flex flex-col gap-10 py-20 md:py-24 lg:flex-row lg:items-end lg:justify-between`}>
        <div className="max-w-2xl">
          <h2 className="text-3xl leading-[1.12] font-bold tracking-tight text-balance md:text-4xl lg:text-5xl">
            {t.bottomTitle}
          </h2>
          <p className="mt-5 text-pretty text-white/70 md:text-lg">{t.bottomDescription}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <ButtonLink
            href="https://aicentos.com/sign-up?aff=Yk78"
            external
            sponsored
            variant="inverted"
            arrow
          >
            {t.bottomPrimary}
          </ButtonLink>
          <ButtonLink href={localePath(lang, '/enterprise')} variant="ghost-inverted">
            {t.bottomSecondary}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
