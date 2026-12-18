import { discoveryPages, discoveryTitle } from './discovery';
import { homeCopy } from './home-copy';
import { siteConfig } from '@/lib/site';
import { DEFAULT_LOCALE, HTML_LANG, localePath, type Locale } from './i18n';
import { FAMILY_LABELS, fetchStatusSnapshot, familyLabelOf } from '@/lib/status';

/** 转义 XML 特殊字符，避免标题里的 & < > 破坏 feed 结构 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

type FeedItem = {
  title: string;
  url: string;
  description: string;
};

/**
 * 状态页的 feed 条目：总览 + 各系列 + 全部在测模型。
 *
 * 与 sitemap 同源，都在构建时抓一次快照枚举，保证新上线的模型被收录。
 * 取数失败时退化为只收录总览页，不让整个 feed 生成失败。
 */
async function getStatusItems(): Promise<FeedItem[]> {
  const overview: FeedItem[] = [
    {
      title: '模型状态监控 · 实时可用率与延迟',
      url: new URL('/status', siteConfig.url).toString(),
      description:
        '全部在售模型的实时健康状态：可用率、响应延迟、端点 PING 与检测历史。',
    },
  ];

  try {
    const snapshot = await fetchStatusSnapshot(10_000);

    const families: FeedItem[] = snapshot.families.map((f) => ({
      title: `${familyLabelOf(f.key)} 模型状态`,
      url: new URL(`/status/${f.key}`, siteConfig.url).toString(),
      description: `${FAMILY_LABELS[f.key] ?? f.key} 共 ${f.models.length} 个在测模型的实时可用率与延迟。`,
    }));

    const models: FeedItem[] = snapshot.models.map((m) => ({
      title: `${m.model} 可用率与延迟监控`,
      url: new URL(`/status/model/${encodeURIComponent(m.model)}`, siteConfig.url).toString(),
      description: `${m.model} 的实时可用率、响应延迟与检测历史。`,
    }));

    return [...overview, ...families, ...models];
  } catch (error) {
    // 取数失败时只收录总览页
    console.warn(
      '[rss] 抓取状态数据失败，仅收录状态总览页：',
      error instanceof Error ? error.message : error,
    );
    return overview;
  }
}

export async function createRssFeed(lang: Locale): Promise<Response> {
  const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME
    ? new Date(process.env.NEXT_PUBLIC_BUILD_TIME)
    : new Date();

  // 每份 Feed 只收录对应语言的真实翻译，中文状态页面仅进入中文 Feed。
  const docItems: FeedItem[] = discoveryPages(lang).map((page) => ({
    title: page.data.title ?? page.url,
    url: new URL(page.url, siteConfig.url).toString(),
    description: page.data.description ?? '',
  }));

  const statusItems = lang === DEFAULT_LOCALE ? await getStatusItems() : [];

  // 同 URL 只保留一条；状态页使用状态快照提供的标题与摘要。
  const uniqueItems = new Map<string, FeedItem>();
  for (const item of [...docItems, ...statusItems]) {
    uniqueItems.set(item.url.replace(/\/$/, ''), item);
  }

  // 没有可信的文章发布日期时省略 pubDate；lastBuildDate 仅表示 Feed 的生成时间。
  const items = [...uniqueItems.values()]
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <description>${escapeXml(item.description)}</description>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(discoveryTitle(lang))}</title>
    <link>${escapeXml(new URL(localePath(lang, '/'), siteConfig.url).toString())}</link>
    <description>${escapeXml(homeCopy(lang).metaDescription)}</description>
    <language>${HTML_LANG[lang]}</language>
    <lastBuildDate>${buildTime.toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(new URL(localePath(lang, '/rss.xml'), siteConfig.url).toString())}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
