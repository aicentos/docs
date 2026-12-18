import { posix } from 'node:path';
import { createElement, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { Building2, CircleAlert, icons, type LucideIcon } from 'lucide-react';
import { siteConfig } from './site';
import { createBuildMemo } from './build-memo';
import { machineResourceTypes } from './machine-resources';
import { getClientSeoTitle } from './client-seo';
import { docs } from 'collections/server';
import { loader, type LoaderPlugin } from 'fumadocs-core/source';
import { docsContentRoute, docsImageRoute, docsRoute } from './shared';
import {
  DEFAULT_LOCALE,
  HTML_LANG,
  isLocale,
  stripLocalePrefix,
  LOCALES,
  docAlternates,
  isTranslatedPage,
  localePath,
  OG_LOCALE,
  type Locale,
} from './i18n';

// 为日志中曾缺失的目录图标显式保留导出，其他图标继续按内容名称解析。
const sidebarIcons: ReadonlyMap<string, LucideIcon> = new Map([
  ['Building2', Building2],
  ['CircleAlert', CircleAlert],
]);

/**
 * 侧边栏图标解析。兼容三种写法：
 *
 *   icon: "Wrench"                  顶层目录用，按 lucide 图标名解析
 *   icon: "/icons/clients/amp.png"  各客户端页用，解析为 <img>
 *   icon: "/icons/cli/codex.svg"    单色品牌图标随主题，*-color.svg 保留配色
 *
 * fumadocs 自带的 lucideIconsPlugin 只认图标名，遇到图片路径会在
 * `icons[path]` 查空后静默返回 undefined，图标整片不显示，因此这里
 * 自己实现一个按前缀分流的分辨器。
 *
 * ⚠️ lucide v1 停用了一批旧图标名（如 BarChart3 → ChartColumn、
 * BarChart → ChartBar）。旧名在包根仍有别名导出，但**不在 `icons`
 * 映射表里**，用它就会静默丢图标。写 icon 前先确认名字在 `icons` 中。
 */
function resolveIcon(icon?: string) {
  if (!icon) return undefined;

  // 专用目录中的单色 SVG 用作遮罩，其余图片保留原始颜色。
  if (
    (/^\/icons\/cli\/[a-z0-9-]+\.svg$/.test(icon) && !icon.endsWith('-color.svg')) ||
    icon === '/icons/brands/windsurf.svg'
  ) {
    const src = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${icon}`;
    const mask = `url("${src}") center / contain no-repeat`;
    return createElement('span', {
      key: 'icon',
      'aria-hidden': true,
      className: 'inline-block size-4 shrink-0 bg-current',
      style: { mask, WebkitMask: mask },
    });
  }

  if (icon.startsWith('/') || icon.startsWith('http')) {
    return createElement('img', {
      // 侧边栏把图标 ReactNode 混进列表渲染，缺 key 会报 React 警告
      key: 'icon',
      src: icon.startsWith('/') ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${icon}` : icon,
      alt: '',
      width: 16,
      height: 16,
      // 与 lucide 图标同尺寸对齐；logo 比例各异，用 contain 避免拉伸
      className: `size-4 shrink-0 rounded-[3px] object-contain${
        icon.startsWith('/icons/brands/') || icon.endsWith('-color.svg') ? ' bg-white' : ''
      }`,
    });
  }

  const Icon = sidebarIcons.get(icon) ?? icons[icon as keyof typeof icons];
  if (!Icon) {
    console.warn(`[icons] 无法解析的图标：${icon}（既不是图片路径，也不是 lucide 图标名）`);
    return undefined;
  }
  return createElement(Icon, { key: 'icon' });
}

/** 等价于 fumadocs 的 iconPlugin，但支持图片路径 */
function mixedIconsPlugin(): LoaderPlugin {
  // file / folder / separator 三种节点都带可选的 icon，处理方式一致
  const replace = <T extends { icon?: ReactNode }>(node: T): T => {
    if (node.icon === undefined || typeof node.icon === 'string') {
      node.icon = resolveIcon(node.icon as string | undefined);
    }
    return node;
  };

  return {
    name: 'aicentos:mixed-icons',
    transformPageTree: { file: replace, folder: replace, separator: replace },
  };
}

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  i18n: {
    languages: [...LOCALES],
    defaultLanguage: DEFAULT_LOCALE,
    // 静态导出没有 middleware，hideLocale 的 rewrite 不可用；这里只影响
    // URL 拼接：默认语言不带前缀（/quickstart），其余 /{lang}/quickstart。
    hideLocale: 'default-locale',
    // parser 'dir'：content/{lang}/ 目录即对应语言，顶层文件归默认语言 zh
    parser: 'dir',
    fallbackLanguage: DEFAULT_LOCALE,
  },
  plugins: [mixedIconsPlugin()],
});

export function getPageImageUrl(page: (typeof source)['$inferPage']) {
  // 语言段放在静态前缀 /og 之后：/og/en/quickstart/image.png。
  // 扩展名必须是真实格式（PNG），部分抓取器按后缀决定是否渲染缩略图。
  // 静态段路由优先级高于根 catch-all，不会像根级 [lang] 那样吞掉 zh 的
  // 无前缀 URL；zh（默认语言）不带语言段。
  const langPrefix = page.locale && page.locale !== DEFAULT_LOCALE ? [page.locale] : [];
  const segments = [...langPrefix, ...page.slugs, 'image.png'];

  return {
    segments,
    url: '/' + [...docsImageRoute.split('/'), ...segments].filter(Boolean).join('/'),
  };
}

export function getPageMarkdownUrl(page: (typeof source)['$inferPage']) {
  const langPrefix = page.locale && page.locale !== DEFAULT_LOCALE ? [page.locale] : [];
  const segments = [...langPrefix, ...page.slugs, 'content.md'];

  return {
    segments,
    url: '/' + [...docsContentRoute.split('/'), ...segments].filter(Boolean).join('/'),
  };
}

/**
 * 回退页的 og 图与 Markdown 副本沿用 zh 版：/[lang]/og、/[lang]/llms.mdx
 * 只为真实翻译的页面生成静态参数，回退页若直接用 page.url 会指向不存在的
 * 路由（内容与 zh 完全一致，指向 zh 资源没有任何损失）。
 */
export function getResourcePage(page: (typeof source)['$inferPage'], lang: Locale) {
  if (isTranslatedPage(page, lang)) return page;
  // fallbackLanguage 机制保证默认语言必有同 slug 页面；?? page 仅作类型兜底
  return source.getPage(page.slugs) ?? page;
}

/**
 * slug → 真实存在翻译的语言清单（不含回退语言）。
 *
 * 只在这里查页面索引：`i18n.ts` 是零依赖纯函数模块，不能反向 import 本文件，
 * 所以 hreflang 的语言清单必须由这一侧算好后传给 `docAlternates`。
 * sitemap 会对同一 slug 反复求值（每个语言各一次），故做一层缓存。
 */
const translatedLocaleCache = new Map<string, Locale[]>();

export function getTranslatedLocales(slugs: readonly string[]): Locale[] {
  const key = slugs.join('/');
  const cached = translatedLocaleCache.get(key);
  if (cached) return cached;

  const languages = LOCALES.filter((lang) => {
    const page = source.getPage([...slugs], lang);
    // 回退页的 path 仍是 zh 源文件路径，isTranslatedPage 据此判定
    return page ? isTranslatedPage(page, lang) : false;
  });

  translatedLocaleCache.set(key, languages);
  return languages;
}

/** 该 slug 在默认语言下的 URL；回退页的 canonical 指回这里 */
function defaultLocaleUrl(slugs: readonly string[]): string {
  const path = slugs.length > 0 ? `/${slugs.join('/')}` : '/';
  return localePath(DEFAULT_LOCALE, path);
}

/** metadata 与结构化数据共用规范地址，回退正文归属默认语言。 */
export function getDocCanonicalUrl(
  page: (typeof source)['$inferPage'],
  lang: Locale,
): string {
  return isTranslatedPage(page, lang) ? page.url : defaultLocaleUrl(page.slugs);
}

/** 文档页独立生成分享信息，避免继承首页的 Twitter 文案与图片。 */
export function docPageMetadata(
  page: (typeof source)['$inferPage'],
  lang: Locale,
): Metadata {
  const contentLocale = isTranslatedPage(page, lang) ? lang : DEFAULT_LOCALE;
  const canonical = getDocCanonicalUrl(page, lang);
  const description = page.data.description?.trim() || page.data.title;
  /*
   * 客户端教程页的 <title> 需要带搜索意图词（"接入 API 教程 / Windows / Mac"），
   * 但 frontmatter 的 title 同时是侧边栏与 H1，不能直接改长。这里只在 metadata
   * 层叠加；非客户端页与未登记的 slug 保持原样。回退页必须用 contentLocale，
   * 否则中文正文会配一个英文标题。
   */
  const seoTitle = getClientSeoTitle(page.slugs, page.data.title, contentLocale);
  const displayTitle = seoTitle ?? page.data.title;
  const title = `${displayTitle} | ${siteConfig.productName}`;
  const image = {
    url: getPageImageUrl(getResourcePage(page, lang)).url,
    width: 1200,
    height: 630,
    // 显式声明类型：微信等抓取器不总能从 URL 推断，缺 type 时可能拒绝预取
    type: 'image/png',
    alt: page.data.title,
  };

  return {
    title: displayTitle,
    description,
    alternates: {
      /**
       * 回退页（`/{lang}/xxx` 渲染中文）不是独立内容：canonical 指回中文版，
       * 否则 Google 会在 `/xxx` 与 `/en/xxx` 之间自行挑选 canonical，结果不可控。
       * 真实翻译页自指，声明"这就是该语言的正式版本"。
       */
      canonical,
      types: {
        'application/rss+xml': [{ url: localePath(lang, '/rss.xml'), title: `${siteConfig.productName} RSS` }],
        ...machineResourceTypes(contentLocale, getPageMarkdownUrl(getResourcePage(page, lang)).url),
      },
      languages: docAlternates(page.slugs, getTranslatedLocales(page.slugs)),
    },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      locale: OG_LOCALE[contentLocale],
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

/** 源文件路径通过页面索引解析，查询参数与锚点独立保留。 */
function resolveMachineLink(href: string, page: (typeof source)['$inferPage'], lang: Locale): string {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return href;
  const canonical = new URL(getDocCanonicalUrl(page, lang), siteConfig.url);
  const resolved = new URL(href, canonical);
  const pathname = href.split(/[?#]/, 1)[0];
  // loader 的相对文件索引不含语言目录，page.path 则保留真实源文件路径。
  const virtualPath = lang !== DEFAULT_LOCALE && page.path.startsWith(`${lang}/`)
    ? page.path.slice(lang.length + 1) : page.path;
  const targetLanguage = stripLocalePrefix(resolved.pathname).lang;
  const target = pathname.startsWith('./') || pathname.startsWith('../')
    ? source.getPageByHref(pathname, { dir: posix.dirname(virtualPath), language: lang })
    : source.getPageByHref(resolved.pathname, { language: targetLanguage });
  if (!target) return resolved.toString();
  const targetLocale = isLocale(target.page.locale ?? '') ? target.page.locale as Locale : DEFAULT_LOCALE;
  const url = new URL(getDocCanonicalUrl(target.page, targetLocale), siteConfig.url);
  url.search = resolved.search;
  url.hash = resolved.hash;
  return url.toString();
}

const memoMarkdownBody = createBuildMemo<string>();

/** 输出带规范来源、正文语言和摘要的可引用文本。 */
export async function getLLMText(
  page: (typeof source)['$inferPage'],
  { sourceLabel = '来源' }: { sourceLabel?: string } = {},
) {
  const requestedLocale = isLocale(page.locale ?? '') ? page.locale as Locale : DEFAULT_LOCALE;
  const lang = isTranslatedPage(page, requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
  const resourcePage = getResourcePage(page, requestedLocale);
  // 只在机器文本请求中加载序列化器，避免普通页面 metadata 承担额外加载成本。
  const body = await memoMarkdownBody(JSON.stringify([resourcePage.url, lang]), async () => {
    const { readableMarkdown } = await import('./llm-markdown');
    return readableMarkdown(await resourcePage.data.getMDAST(), (href) =>
      resolveMachineLink(href, resourcePage, lang),
    );
  });
  const singleLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();
  return [
    `# ${singleLine(page.data.title)}`,
    `${sourceLabel}: ${new URL(getDocCanonicalUrl(page, requestedLocale), siteConfig.url)}`,
    `Language: ${HTML_LANG[lang]}`,
    ...(page.data.description?.trim() ? [`> ${singleLine(page.data.description)}`] : []),
    body,
  ].join('\n\n');
}
