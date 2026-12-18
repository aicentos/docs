import { DEFAULT_LOCALE, isTranslatedPage, localePath, type Locale } from '@/lib/i18n';
import { docGraph, softwareApplicationNode, websiteNode } from '@/lib/structured-data';
import { source } from '@/lib/source';

type DocPage = (typeof source)['$inferPage'];

/** JSON-LD 输出。内容全部来自构建期常量与 frontmatter，转义 < 防止提前闭合 script。 */
function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // frontmatter 可能含 HTML 片段；JSON 解析后仍还原原文
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

/**
 * 站点级结构化数据：Organization + WebSite + SoftwareApplication。
 *
 * 挂载点在各语言的文档外壳与首页里，而不是根布局——根布局拿不到当前语言，
 * 会把 /en 页面的 WebSite 声明成 zh-CN。`@id` 全站一致，AI 与搜索据此
 * 把七个语言版本聚合成同一个站点实体。
 */
export function SiteStructuredData({ lang }: { lang: Locale }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        // Organization 由根布局统一输出（全站每页一份），这里只补与语言相关的实体；
        // 节点上的 publisher/inLanguage 用 @id 引用它，不会因省略而断链。
        '@graph': [websiteNode(lang), softwareApplicationNode(lang)],
      }}
    />
  );
}

/** 文档页结构化数据：TechArticle + BreadcrumbList（+ 正文真有问答时的 FAQPage）。 */
export function DocStructuredData({ page, lang }: { page: DocPage; lang: Locale }) {
  const contentLocale = isTranslatedPage(page, lang) ? lang : DEFAULT_LOCALE;
  return (
    <>
      <link rel="describedby" type="text/plain" href={localePath(contentLocale, '/llms.txt')} />
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': docGraph(page, lang) }} />
    </>
  );
}
