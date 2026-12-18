import {
  DEFAULT_LOCALE,
  HTML_LANG,
  isTranslatedPage,
  localePath,
  type Locale,
} from '@/lib/i18n';
import { getDocCanonicalUrl, getPageImageUrl, getResourcePage, source } from '@/lib/source';
import { getContentDates } from '@/lib/content-dates';
import { siteConfig } from '@/lib/site';
import { homeCopy } from '@/lib/home-copy';

/**
 * JSON-LD 的唯一构造点。
 *
 * 三类节点分开：
 * - 站点级（Organization / WebSite / SoftwareApplication）：每个页面都输出，
 *   同一份 `@id` 让 AI 与搜索把各语言页面聚合成同一个实体；
 * - 文档级（TechArticle / BreadcrumbList）：只有文档页输出；
 * - FAQPage：只在正文里真的有问答结构时输出，绝不凭空编造。
 *
 * 静态导出下所有值在构建期算好，不存在运行时请求。
 */

/** 组织节点的稳定标识：所有页面的 publisher/author 都指向它 */
const ORGANIZATION_ID = `${siteConfig.url}/#organization`;
/** 文档许可与页脚一致：CC BY 4.0 */
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** 社交账号。只在确认属于本站时添加，避免 sameAs 指向无关实体 */
const SAME_AS = [
  'https://github.com/aicentos',
  'https://www.producthunt.com/@aicentos_gateway',
  'https://medium.com/@aicentos-gateway',
  'https://dev.to/aicentosgateway',
  'https://hashnode.com/@aicentos-gateway',
  'https://huggingface.co/aicentos-gateway',
];
/** 站内搜索不支持 query 参数（索引在客户端加载），因此不写 SearchAction */

type DocPage = (typeof source)['$inferPage'];

function absolute(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/** 当前页面正文所属语言：回退页的正文其实是默认语言 */
export function contentLocaleOf(page: DocPage, lang: Locale): Locale {
  return isTranslatedPage(page, lang) ? lang : DEFAULT_LOCALE;
}

/** Organization：跨页共用同一 `@id`，AI 侧才能聚合成同一实体 */
export function organizationNode() {
  const t = homeCopy(DEFAULT_LOCALE);
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: siteConfig.productName,
    url: siteConfig.productUrl,
    logo: absolute('/logo.png'),
    description: t.metaDescription,
    sameAs: SAME_AS,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'aicentos.ai@gmail.com',
        availableLanguage: Object.values(HTML_LANG),
      },
    ],
  };
}

/**
 * WebSite：`url` 与 `inLanguage` 跟随当前语言版本。
 * 每个语言一个独立 `@id`，不把英文页声明成中文站。
 */
export function websiteNode(lang: Locale) {
  const t = homeCopy(lang);
  const homeUrl = absolute(localePath(lang, '/'));
  return {
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    name: siteConfig.name,
    url: homeUrl,
    description: t.metaDescription,
    inLanguage: HTML_LANG[lang],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/**
 * SoftwareApplication：描述服务本身。
 *
 * 不输出 offers——价格随时由定价接口变化，构建期拿不到可靠数字，
 * 写死任何一个价格都会变成过期事实。等有稳定价目源再补。
 */
export function softwareApplicationNode(lang: Locale) {
  const t = homeCopy(lang);
  return {
    '@type': 'SoftwareApplication',
    '@id': `${absolute(localePath(lang, '/'))}#app`,
    name: siteConfig.productName,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    url: absolute(localePath(lang, '/')),
    description: t.metaDescription,
    inLanguage: HTML_LANG[lang],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/**
 * 文档页所在的分类名（articleSection）。
 *
 * 取该语言 meta.json 里目录的标题：既保证多语言正确（en 是 "API Reference"，
 * zh 是 "API 接口"），又不会在代码里硬编码任何语言的文案。逐层下钻，
 * 命中最近一层带标题的文件夹即返回；顶层页没有分类，返回 undefined。
 */
function sectionNameOf(page: DocPage, contentLocale: Locale): string | undefined {
  if (page.slugs.length === 0) return undefined;
  // meta.json 的目录标题只服务导航；页树节点没有 slugs 字段，只能按 url 比对。
  // 逐层下钻：用该深度父页的规范 url 判断当前页落在哪个文件夹下。
  let nodes = source.getPageTree(contentLocale).children;
  let name: string | undefined;

  for (let depth = 0; depth < page.slugs.length; depth += 1) {
    const wanted = source.getPage(page.slugs.slice(0, depth + 1), contentLocale)?.url;
    if (!wanted) break;
    const folder = nodes.find((node) => {
      if (node.type !== 'folder') return false;
      const pages = node.index ? [node.index, ...node.children] : node.children;
      return pages.some((child) => child.type === 'page' && child.url === wanted);
    });
    if (folder?.type !== 'folder') break;
    // folder.name 是 ReactNode，只有字符串才能进 JSON-LD
    if (typeof folder.name === 'string' && folder.name.trim()) name = folder.name.trim();
    nodes = folder.children;
  }

  return name;
}

/**
 * `structuredData.contents[].heading` 存的是标题的 **id**（`"步骤-1注册账户"`），
 * 不是标题原文（`"步骤 1：注册账户"`）——标点被去掉、空格换成连字符。
 * 直接拿它做问句/编号判定会全部落空，所以先用 headings 表把 id 映射回原文。
 */
function headingTextMap(page: DocPage): Map<string, string> {
  const headings = page.data.structuredData?.headings ?? [];
  return new Map(headings.map((heading) => [heading.id, heading.content]));
}

/** 整篇即一份完整上手流程的页面，才值得输出 HowTo */
const HOWTO_SLUGS = new Set(['quickstart']);

/**
 * 问句标题的判定。
 *
 * 中文标题大量省略问号（「aicentos 是什么」「API 中转安全吗」），只认问号会
 * 把大半问答漏掉，所以三种形态都认：问号/语气词结尾、疑问词开头、疑问结构
 * 出现在句中。宽松匹配的误判由调用方的"至少两条"门槛兜住——单个陈述句被
 * 当成问题不会产出 FAQPage。
 */
const QUESTION_PREFIX =
  /^(如何|怎么|怎样|为什么|为何|什么是|什么|是否|能否|可以|要不要|该不该|哪里|哪些|\bhow\b|\bwhat\b|\bwhy\b|\bwhich\b|\bwhen\b|\bcan\b|\bshould\b|\bdo\b|\bdoes\b|\bis\b|comment\b|pourquoi\b|qu[e']|как\b|почему\b|стоит ли|можно ли|làm sao|tại sao|có nên)/i;

/**
 * 疑问结构必须落在句尾。「第三步：进容器，认清你在哪里」里的"在哪里"在句中，
 * 那是叙述不是提问；只有整句以疑问结构收尾才算问句。
 */
const QUESTION_INLINE =
  /(是什么|有什么区别|什么区别|怎么办|怎么做|怎么处理|怎么用|怎么选|怎么验证|怎么判断|怎么配置|多久|多少|在谁|从哪里开始|从哪里|在哪里|从哪|在哪|是否|哪些|哪个|为什么|如何|吗|呢)\s*[？?]?\s*$/;

function isQuestion(heading: string): boolean {
  const text = heading.trim();
  if (/[?？]\s*$/.test(text)) return true;
  if (QUESTION_PREFIX.test(text)) return true;
  return QUESTION_INLINE.test(text);
}

/**
 * 从正文抽取问答对。
 *
 * 数据源是 fumadocs 在构建期生成的 `structuredData.contents`（标题 + 其下
 * 正文段落）。只认"标题本身是问句"的块——把陈述句硬当问题会产出
 * Rich Results 判为无效的 FAQPage。抽不到就返回空数组，调用方据此跳过。
 */
export function extractFaq(page: DocPage): Array<{ question: string; answer: string }> {
  const contents = page.data.structuredData?.contents;
  if (!contents) return [];

  const titles = headingTextMap(page);
  // 同一标题可能有多段正文，按标题聚合后再判定
  const grouped = new Map<string, string[]>();
  for (const entry of contents) {
    const id = entry.heading?.trim();
    const text = entry.content.trim();
    if (!id || !text) continue;
    // 映射不到原文的块说明 headings 表和 contents 对不上，宁可跳过
    const heading = titles.get(id)?.trim();
    if (!heading || !isQuestion(heading)) continue;
    const bucket = grouped.get(heading);
    if (bucket) bucket.push(text);
    else grouped.set(heading, [text]);
  }

  return [...grouped.entries()].map(([question, paragraphs]) => ({
    question,
    // Answer 是纯文本字段，段落之间用空格连接，避免把 Markdown 语法带进去
    answer: paragraphs.join(' ').replace(/\s+/g, ' ').slice(0, 1000),
  }));
}

/**
 * 从正文抽取 HowTo 步骤。
 *
 * 只认「步骤 N：xxx / Step N: xxx」这类编号小节——这些标题在页面上就是
 * 依次执行的三个动作，与 HowTo 的语义一一对应。标题编号不连续、少于两步
 * 或压根没有编号小节时返回空数组，调用方据此跳过，绝不按段落顺序臆造步骤。
 */
export function extractHowToSteps(page: DocPage): Array<{ name: string; text: string }> {
  const contents = page.data.structuredData?.contents;
  if (!contents) return [];

  const titles = headingTextMap(page);
  const stepHeading = /^(?:步骤|Step|Étape|Шаг|Bước)\s*(\d+)\s*[：:.、\-—]?\s*(.+)$/i;

  // 步骤标题在 contents 里可能没有任何正文（正文全挂在它的 h3 子标题下，
  // 如「步骤 3」下面是「先选对 Base URL」「验证连通性」），只遍历 contents
  // 会漏掉这类步骤。所以先扫目录，按标题深度把每个标题归属到最近的步骤。
  const stepOf = new Map<string, number>();
  const stepNames = new Map<number, string>();
  const stack: Array<{ depth: number; step: number | null }> = [];
  for (const item of page.data.toc) {
    const id = item.url.startsWith('#') ? item.url.slice(1) : item.url;
    if (!id) continue;
    // 目录是扁平的，出栈到同级或更深的标题
    while (stack.length > 0 && stack[stack.length - 1].depth >= item.depth) stack.pop();
    const match = titles.get(id)?.trim().match(stepHeading);
    if (match) {
      const step = Number(match[1]);
      stepNames.set(step, match[2].trim());
      stack.push({ depth: item.depth, step });
      stepOf.set(id, step);
      continue;
    }
    // 非步骤标题继承最近一个更浅标题的步骤归属
    const step = stack[stack.length - 1]?.step ?? null;
    stack.push({ depth: item.depth, step });
    if (step !== null) stepOf.set(id, step);
  }
  // 正文块连一个步骤标题都没匹配上，说明页面不是编号流程
  if (stepNames.size < 2) return [];

  const grouped = new Map<number, string[]>();
  for (const entry of contents) {
    const id = entry.heading?.trim();
    const text = entry.content.trim();
    if (!id || !text) continue;
    const step = stepOf.get(id);
    if (step === undefined) continue;
    const bucket = grouped.get(step);
    if (bucket) bucket.push(text);
    else grouped.set(step, [text]);
  }

  // 只保留有正文的步骤：标题下若连一段描述都没有，写进 HowTo 也是空壳
  const ordered = [...grouped.entries()].sort(([a], [b]) => a - b);
  // 编号必须从 1 开始且连续，中间缺一步说明正文不是完整流程
  for (let i = 0; i < ordered.length; i += 1) {
    if (ordered[i][0] !== i + 1) return [];
  }

  return ordered.map(([index, paragraphs]) => ({
    name: stepNames.get(index) ?? '',
    text: paragraphs.join(' ').replace(/\s+/g, ' ').slice(0, 1000),
  }));
}

/**
 * 文档页的 @graph：TechArticle + BreadcrumbList（+ 正文真有问答时的 FAQPage）。
 *
 * 面包屑只链接当前正文语言下真实存在的父文档，不为目录名编造落地页。
 */
export function docGraph(page: DocPage, lang: Locale) {
  const contentLocale = contentLocaleOf(page, lang);
  const canonical = absolute(getDocCanonicalUrl(page, lang));
  const homeUrl = absolute(localePath(contentLocale, '/'));
  const breadcrumbs: Array<{ name: string; url: string }> = [
    { name: siteConfig.productName, url: homeUrl },
  ];

  for (let depth = 1; depth < page.slugs.length; depth += 1) {
    const parent = source.getPage(page.slugs.slice(0, depth), contentLocale);
    if (!parent || !isTranslatedPage(parent, contentLocale)) continue;
    breadcrumbs.push({
      name: parent.data.title,
      url: absolute(getDocCanonicalUrl(parent, contentLocale)),
    });
  }
  breadcrumbs.push({ name: page.data.title, url: canonical });

  const section = sectionNameOf(page, contentLocale);
  const image = absolute(getPageImageUrl(getResourcePage(page, lang)).url);
  const description = page.data.description?.trim() || page.data.title;
  // 日期取自 git 提交记录；拿不到（浅克隆/非 git 部署）就整个字段省略，
  // 不写一个和正文无关的构建时间充当修改日期。
  const dates = getContentDates(page.path);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'TechArticle',
      '@id': `${canonical}#article`,
      url: canonical,
      mainEntityOfPage: canonical,
      headline: page.data.title,
      description,
      inLanguage: HTML_LANG[contentLocale],
      image,
      license: LICENSE_URL,
      ...(section ? { articleSection: section } : {}),
      ...(dates ? { datePublished: dates.published, dateModified: dates.modified } : {}),
      // author 内联而非纯 @id 引用：Google 富结果对 author 的解析更稳。
      // 带同一个 @id，校验器会把它与根布局输出的 Organization 合并成
      // 同一实体，而不是算成第二个组织节点。
      author: {
        '@type': 'Organization',
        '@id': ORGANIZATION_ID,
        name: siteConfig.productName,
        url: siteConfig.productUrl,
      },
      publisher: { '@id': ORGANIZATION_ID },
      isPartOf: { '@id': `${homeUrl}#website` },
      // 正文结构：文章以面包屑为阅读路径
      breadcrumb: { '@id': `${canonical}#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    },
  ];

  // FAQPage 只在真有问答标题时追加，且至少两条才值得单独成节点
  const faq = extractFaq(page);
  if (faq.length >= 2) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      inLanguage: HTML_LANG[contentLocale],
      isPartOf: { '@id': `${homeUrl}#website` },
      mainEntity: faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  }

  // HowTo 只给整篇就是一个完整上手流程的页面：抽取靠正文的编号小节，
  // 抽不到就地跳过，不把教程页硬套成 HowTo。
  if (HOWTO_SLUGS.has(page.slugs.join('/'))) {
    const steps = extractHowToSteps(page);
    if (steps.length >= 2) {
      graph.push({
        '@type': 'HowTo',
        '@id': `${canonical}#howto`,
        name: page.data.title,
        description,
        inLanguage: HTML_LANG[contentLocale],
        step: steps.map((item, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: item.name,
          text: item.text,
        })),
      });
    }
  }

  return graph;
}
