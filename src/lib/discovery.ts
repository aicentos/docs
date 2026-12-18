import { getLLMText, getPageMarkdownUrl, source } from './source';
import { DEFAULT_LOCALE, HTML_LANG, LOCALE_ITEMS, isTranslatedPage, localePath, type Locale } from './i18n';
import { homeCopy } from './home-copy';
import { footerCopy } from './site-copy';
import { discoveryCopy } from './discovery-copy';
import { siteConfig } from './site';

/** 只收录真实翻译，避免外语资源混入 loader 自动回退的中文正文。 */
export function discoveryPages(lang: Locale) {
  return source.getPages(lang).filter((page) => isTranslatedPage(page, lang));
}

export function discoveryTitle(lang: Locale): string {
  return `${siteConfig.productName} ${footerCopy(lang).brandSuffix}`;
}

function markdownText(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/[\\[\]]/g, '\\$&');
}

function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString().replace(/\(/g, '%28').replace(/\)/g, '%29');
}

function textResponse(body: string, lang: Locale): Response {
  return new Response(`${body}\n`, { headers: {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Language': HTML_LANG[lang],
    'Cache-Control': 'public, max-age=0, must-revalidate',
  } });
}

export function createLlmsIndex(lang: Locale): Response {
  const t = discoveryCopy(lang);
  const groups = new Map<string, string[]>();
  for (const page of discoveryPages(lang)) {
    const category = page.slugs[0];
    const topic = category === 'api' || category === 'clients' || category === 'enterprise' || category === 'billing'
      ? t.topics[category] : t.topics.other;
    const description = page.data.description ? `: ${markdownText(page.data.description)}` : '';
    const entry = `- [${markdownText(page.data.title)}](${absoluteUrl(getPageMarkdownUrl(page).url)})${description}`;
    const entries = groups.get(topic) ?? [];
    entries.push(entry);
    groups.set(topic, entries);
  }

  const resources = [
    `- [${t.full}](${absoluteUrl(localePath(lang, '/llms-full.txt'))})`,
    `- [${t.sitemap}](${absoluteUrl('/sitemap.xml')})`,
    `- [${footerCopy(lang).rssAria}](${absoluteUrl(localePath(lang, '/rss.xml'))})`,
    ...(lang === DEFAULT_LOCALE ? [`- [${t.status}](${absoluteUrl('/status')})`] : []),
    ...LOCALE_ITEMS.map(({ name, locale }) =>
      `- [${name}](${absoluteUrl(localePath(locale, '/llms.txt'))})`,
    ),
  ];
  return textResponse([
    `# ${discoveryTitle(lang)}`,
    `> ${homeCopy(lang).metaDescription}`,
    t.intro,
    ...[...groups].map(([topic, entries]) => `## ${topic}\n\n${entries.join('\n')}`),
    `## Optional\n\n${resources.join('\n')}`,
  ].join('\n\n'), lang);
}

export async function createLlmsFull(lang: Locale): Promise<Response> {
  const t = discoveryCopy(lang);
  const pages = await Promise.all(discoveryPages(lang).map((page) =>
    getLLMText(page, { sourceLabel: t.sourceLabel }),
  ));
  return textResponse([
    `# ${discoveryTitle(lang)}`,
    `> ${homeCopy(lang).metaDescription}`,
    t.fullIntro,
    `[${t.index}](${absoluteUrl(localePath(lang, '/llms.txt'))})`,
    pages.join('\n\n---\n\n'),
  ].join('\n\n'), lang);
}
