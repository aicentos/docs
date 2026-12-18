import { HTML_LANG, localePath, type Locale } from './i18n';
import { siteConfig } from './site';

/** HTML 中的机器可读入口；调用方传入实际正文语言。 */
export function machineResourceTypes(lang: Locale, markdownUrl?: string) {
  const name = `${siteConfig.productName} (${HTML_LANG[lang]})`;
  return {
    'text/plain': [
      { url: localePath(lang, '/llms.txt'), title: `${name} llms.txt` },
      { url: localePath(lang, '/llms-full.txt'), title: `${name} llms-full.txt` },
    ],
    ...(markdownUrl ? {
      'text/markdown': [{ url: markdownUrl, title: `${name} Markdown` }],
    } : {}),
  };
}
