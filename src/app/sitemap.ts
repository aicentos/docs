import type { MetadataRoute } from 'next';
import { getTranslatedLocales, source } from '@/lib/source';
import { getContentDates, getRepoDates } from '@/lib/content-dates';
import { docAlternates, isLocale, isTranslatedPage, LOCALES, localePath, DEFAULT_LOCALE, type Locale } from '@/lib/i18n';
import { siteConfig } from '@/lib/site';
import { FAMILY_ORDER, fetchStatusSnapshot } from '@/lib/status';

/** XML 站点地图不会应用 metadataBase，语言版本地址必须显式转为绝对 URL。 */
function absoluteAlternates(slugs: readonly string[], locales: readonly Locale[] = LOCALES) {
  return Object.fromEntries(
    Object.entries(docAlternates(slugs, locales)).map(([lang, path]) => [
      lang,
      new URL(path, siteConfig.url).toString(),
    ]),
  );
}

/**
 * 状态页的 URL。监控数据变化频繁，这些页面优先级仅次于首页，
 * 且每次构建都会重新抓取模型清单，保证新上线的模型也能被收录。
 */
async function getStatusEntries(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [
    {
      url: new URL('/status', siteConfig.url).toString(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
  ];

  try {
    const snapshot = await fetchStatusSnapshot(10_000);
    // 状态页没有 MDX 源文件，页面内容就是这批监控数据的渲染结果，
    // 快照抓取时间即内容实质更新的时间；拿不到快照时（走 catch 分支）
    // 这些页面根本不会进 sitemap，因此这里总是有可靠日期。
    const snapshotModified = new Date(snapshot.fetchedAt).toISOString();
    return [
      ...base.map((entry) => ({ ...entry, lastModified: snapshotModified })),
      // 只收录分组页真正生成的系列：/status/[fam] 的 generateStaticParams
      // 用 FAMILY_ORDER 过滤，sitemap 若照搬 snapshot.families 会收录
      // 未生成的系列（如面板里的新上游），线上即 404。
      ...snapshot.families
        .filter((f) => FAMILY_ORDER.includes(f.key))
        .map((f) => ({
          url: new URL(`/status/${f.key}`, siteConfig.url).toString(),
          lastModified: snapshotModified,
          changeFrequency: 'hourly' as const,
          priority: 0.7,
        })),
      ...snapshot.models.map((m) => ({
        url: new URL(`/status/model/${encodeURIComponent(m.model)}`, siteConfig.url).toString(),
        lastModified: snapshotModified,
        changeFrequency: 'daily' as const,
        priority: 0.6,
      })),
    ];
  } catch (error) {
    // 取数失败时只收录总览页，不让整个 sitemap 生成失败
    console.warn(
      '[sitemap] 抓取状态数据失败，仅收录状态总览页：',
      error instanceof Error ? error.message : error,
    );
    return base;
  }
}

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  /**
   * 首页没有 MDX 源文件，它变不变取决于首页文案文件。取该文件的提交时间：
   * 改了文案就是内容更新，没改就沿用上次的日期。
   */
  const homeLastModified = getRepoDates('src/lib/home-copy.ts')?.modified;
  const homeEntries: MetadataRoute.Sitemap = LOCALES.map((lang) => ({
    url: new URL(localePath(lang, '/'), siteConfig.url).toString(),
    ...(homeLastModified ? { lastModified: homeLastModified } : {}),
    changeFrequency: 'weekly' as const,
    priority: 1,
    alternates: { languages: absoluteAlternates([]) },
  }));

  /**
   * 文档页按语言展开，每条带 hreflang 语言簇；zh 条目的 URL 本就无前缀。
   *
   * 未翻译的回退页（`/{lang}/xxx` 渲染的还是中文）不单独收录：它的 canonical
   * 已指向中文版，收录只会浪费抓取预算，并在 Search Console 里堆出大量
   * "已提交但未被选为规范页"。真实翻译页才作为该语言的独立条目出现。
   */
  const docPages: MetadataRoute.Sitemap = source.getLanguages().flatMap((entry) => {
    if (!isLocale(entry.language)) return [];
    const lang = entry.language;

    return entry.pages
      .filter((page) => isTranslatedPage(page, lang))
      // 外语状态页只是「面板仅中文可用」的一句占位，正文没有实质内容；
      // 收进 sitemap 会被判低质/重复，只保留中文状态页。
      .filter((page) => !(page.slugs[0] === 'status' && lang !== DEFAULT_LOCALE))
      .map((page) => ({
        url: new URL(page.url, siteConfig.url).toString(),
        // 逐页真实提交时间；拿不到就省略该字段，不用构建时间冒充内容更新
        ...(getContentDates(page.path) ? { lastModified: getContentDates(page.path)!.modified } : {}),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
        alternates: { languages: absoluteAlternates(page.slugs, getTranslatedLocales(page.slugs)) },
      }));
  });

  const statusPages = await getStatusEntries();

  const entries: MetadataRoute.Sitemap = [
    ...homeEntries,
    ...docPages,
    ...statusPages,
  ];

  // 文档站已移到根路径，存在 / 与 /introduction 指向同一内容等情况，统一去重
  const seen = new Set<string>();
  return entries.filter((entry) => {
    const normalized = entry.url.replace(/\/$/, '');
    if (seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}
