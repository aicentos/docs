import Link from '@/components/app-link';
import Image from 'next/image';
import brandLogo from '../../public/logo.png';
import { Rss } from 'lucide-react';
import { gitConfig } from '@/lib/shared';
import { siteConfig } from '@/lib/site';
import { footerCopy } from '@/lib/site-copy';
import { localePath, type Locale } from '@/lib/i18n';

/**
 * GitHub 图标。lucide-react 从 v1 起移除了品牌图标（`Github` 不再导出），
 * 这里直接内联官方 mark 的 path，避免为一个小图标引入额外依赖。
 */
function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58l-.01-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.24-3.23-.13-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.88.12 3.18.77.84 1.24 1.92 1.24 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.81 1.1.81 2.22l-.01 3.29c0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
    </svg>
  );
}

/**
 * 站点公共底部。首页与文档布局共用这一份，避免两边各写一套、
 * 链接改一处漏一处。
 *
 * 文档链接用 AppLink，TXT/XML 资源用原生链接；站外（主站、GitHub、
 * 状态页）一律 target="_blank" + rel="noreferrer noopener"。
 * 注意 /status 监控页本期仅中文，不做本地化前缀。
 */

type FooterLink = { label: string; href: string; external?: boolean; document?: boolean };
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const footerLinkClass =
  'rounded-sm text-sm text-fd-muted-foreground transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand';

function LinkColumn({ title, links, note }: { title: string; links: FooterLink[]; note?: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-fd-foreground">{title}</h3>
      {note && <p className="mt-1 text-xs text-fd-muted-foreground">{note}</p>}
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            {link.external || link.document ? (
              <a
                href={link.document ? `${basePath}${link.href}` : link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noreferrer noopener' : undefined}
                className={footerLinkClass}
              >
                {link.label}
              </a>
            ) : (
              <Link
                href={link.href}
                className={footerLinkClass}
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ lang = 'zh' }: { lang?: Locale }) {
  const year = new Date().getFullYear();
  const t = footerCopy(lang);
  const lp = (path: string) => localePath(lang, path);

  const productLinks: FooterLink[] = [
    { label: 'Centfox', href: lp('/centfox') },
    { label: 'Centfox Web', href: 'https://app.centfox.aicentos.com/', external: true },
    { label: t.labels.dashboard, href: `${siteConfig.productUrl}/dashboard/overview`, external: true },
    { label: t.labels.keys, href: `${siteConfig.productUrl}/keys`, external: true },
    { label: t.labels.wallet, href: `${siteConfig.productUrl}/wallet`, external: true },
    { label: t.labels.pricing, href: `${siteConfig.productUrl}/pricing`, external: true },
    // 监控页未本地化：各语言页脚统一指向中文监控页
    { label: t.labels.status, href: '/status' },
  ];

  const docLinks: FooterLink[] = [
    { label: t.labels.quickstart, href: lp('/quickstart') },
    { label: t.labels.clients, href: lp('/clients/claude-code') },
    { label: t.labels.api, href: lp('/api/chat/openai/chat-completions') },
    { label: t.labels.models, href: lp('/billing/models-list') },
    { label: t.labels.billingPricing, href: lp('/billing/pricing') },
    { label: t.labels.errors, href: lp('/billing/errors') },
    // 关于/FAQ 文档当前仅中文：回退页的 canonical 指回中文版，链接不做语言前缀
    { label: t.labels.about, href: '/about' },
    { label: t.labels.faq, href: '/faq' },
  ];

  const resourceLinks: FooterLink[] = [
    { label: 'llms.txt', href: lp('/llms.txt'), document: true },
    { label: 'llms-full.txt', href: lp('/llms-full.txt'), document: true },
    { label: 'sitemap.xml', href: '/sitemap.xml', document: true },
    { label: t.rssAria, href: lp('/rss.xml'), document: true },
    { label: t.labels.apiExplorer, href: 'https://aicentos.apifox.cn', external: true },
  ];

  return (
    <footer className="mt-auto border-t border-fd-border bg-fd-card/40">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-12 md:py-16">
        {/* 三档自适应：手机 2 列（品牌块占满整行）、sm 起 3 列（品牌块整行 +
            三组链接并排，平台 iframe 里的中等宽度不再拉成超长单列）、md 起 4 列 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:gap-x-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-3 md:col-span-1">
            <Link
              href={lp('/')}
              className="inline-flex items-center gap-2 text-base font-semibold text-fd-foreground transition-colors hover:text-brand"
            >
              <Image src={brandLogo} alt="" width={28} height={28} className="shrink-0 rounded-sm" />
              {siteConfig.productName}
              <span className="text-sm font-normal text-fd-muted-foreground">{t.brandSuffix}</span>
            </Link>
            <p className="mt-4 max-w-xs text-pretty text-sm text-fd-muted-foreground">{t.tagline}</p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={`https://github.com/${gitConfig.user}/${gitConfig.repo}`}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={t.githubAria}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:border-brand/40 hover:text-brand"
              >
                <GithubMark className="size-4" />
              </a>
              <a
                href={`${basePath}${lp('/rss.xml')}`}
                aria-label={t.rssAria}
                title={t.rssAria}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:border-brand/40 hover:text-brand"
              >
                <Rss aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>

          <LinkColumn title={t.columns[0]} links={productLinks} />
          <LinkColumn title={t.columns[1]} links={docLinks} />
          <LinkColumn title={t.columns[2]} links={resourceLinks} />
          {/* 企业级 / 安全性：08 篇新增板块，文档当前仅中文，链接不做语言前缀 */}
          <LinkColumn
            title={t.enterpriseColumn}
            note={lang === 'zh' ? undefined : t.chineseOnly}
            links={[...t.enterpriseLinks, { label: t.labels.support, href: '/enterprise/support' }]}
          />
          <LinkColumn
            title={t.securityColumn}
            note={lang === 'zh' ? undefined : t.chineseOnly}
            links={t.securityLinks.map(({ label, href }) => ({ label, href }))}
          />
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-fd-border pt-6 text-xs text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.productName}. All rights reserved.
          </p>
          <p>
            {t.licensePrefix}{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer noopener"
              className="underline-offset-4 hover:text-brand hover:underline"
            >
              CC BY 4.0
            </a>{' '}
            {t.licenseSuffix}
          </p>
        </div>
      </div>
    </footer>
  );
}
