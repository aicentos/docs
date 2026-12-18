import { getDocCanonicalUrl, getLLMText, getPageMarkdownUrl, getResourcePage, source } from '@/lib/source';
import { createHomeMarkdown } from '@/lib/home-markdown';
import { DEFAULT_LOCALE, HTML_LANG, isLocale, isTranslatedPage, localePath, type Locale } from '@/lib/i18n';
import { discoveryCopy } from '@/lib/discovery-copy';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/lib/site';

export const revalidate = false;
export const dynamicParams = false;

/**
 * 文档 Markdown 副本，单路由服务全部语言：
 * - zh（默认语言）：/llms.mdx/quickstart/content.md
 * - 其余语言：/llms.mdx/en/quickstart/content.md（语言段在 /llms.mdx 后）
 * - 首页副本：/llms.mdx/index/content.md 与 /llms.mdx/{lang}/index/content.md，
 *   由 home-copy 生成，供 Worker/代理对 `/`、`/{lang}` 做 Accept: text/markdown 协商。
 *
 * generateStaticParams 只为 zh 与真实翻译的页面生成；回退页复用 zh 副本。
 */
export async function GET(_req: Request, { params }: RouteContext<'/llms.mdx/[[...slug]]'>) {
  const { slug } = await params;
  if (!slug || slug.at(-1) !== 'content.md') notFound();
  let lang: Locale = DEFAULT_LOCALE;
  let slugs = slug.slice(0, -1);
  if (slugs.length && isLocale(slugs[0]) && slugs[0] !== DEFAULT_LOCALE) {
    lang = slugs[0];
    slugs = slugs.slice(1);
  }

  if (slugs.length === 1 && slugs[0] === 'index') {
    return new Response(createHomeMarkdown(lang), {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Language': HTML_LANG[lang],
        'Link': `<${new URL(localePath(lang, '/'), siteConfig.url)}>; rel="canonical", <${new URL(localePath(lang, '/llms.txt'), siteConfig.url)}>; rel="describedby"`,
        'Cache-Control': 'public, max-age=0, must-revalidate',
      },
    });
  }

  const page = source.getPage(slugs, lang);
  if (!page || !isTranslatedPage(page, lang)) notFound();
  const canonical = new URL(getDocCanonicalUrl(page, lang), siteConfig.url);
  const index = new URL(localePath(lang, '/llms.txt'), siteConfig.url);

  return new Response(await getLLMText(page, { sourceLabel: discoveryCopy(lang).sourceLabel }), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Language': HTML_LANG[lang],
      'Link': `<${canonical}>; rel="canonical", <${index}>; rel="describedby"`,
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}

export function generateStaticParams() {
  const seen = new Set<string>();
  const params: Array<{ slug: string[] }> = [];

  // 首页副本：zh 在 /llms.mdx/index，其余语言在 /llms.mdx/{lang}/index。
  params.push({ slug: ['index', 'content.md'] });
  for (const entry of source.getLanguages()) {
    if (!isLocale(entry.language) || entry.language === DEFAULT_LOCALE) continue;
    params.push({ slug: [entry.language, 'index', 'content.md'] });
  }

  for (const entry of source.getLanguages()) {
    if (!isLocale(entry.language)) continue;
    const lang: Locale = entry.language;
    for (const page of entry.pages) {
      const slug = getPageMarkdownUrl(getResourcePage(page, lang)).segments;
      const key = slug.join('/');
      if (seen.has(key)) continue;
      seen.add(key);
      params.push({ slug });
    }
  }

  return params;
}