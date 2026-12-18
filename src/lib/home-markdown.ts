import { homeCopy, fmt } from './home-copy';
import { countClientGuides } from './client-guides';
import { HTML_LANG, LOCALE_ITEMS, localePath, type Locale } from './i18n';
import { siteConfig } from './site';

// 首页 Markdown 副本：按 home-page.tsx 与 home/ 各组件的区块顺序生成。
// 路径常量镜像组件内定义（HERO_POINT_PATHS、SECURITY_PATHS、CHAIN_*、
// ENTERPRISE_LINKS、PANELS、DOC_ENTRIES），组件调整时两处需同步。
const HERO_POINT_PATHS = ['/enterprise/pool-verification', '/enterprise/security-compliance', '/enterprise'] as const;
const DOC_ENTRY_PATHS = ['/quickstart', '/billing/models-list', '/api/chat/openai/chat-completions', '/clients/claude-code'] as const;
const PANEL_HREFS = ['https://status.aicentos.com/', 'https://aicentos.com/pricing', 'https://aicentos.com/rankings?period=today'] as const;
const SECURITY_PATHS = [
  '/enterprise/security-compliance',
  '/enterprise/security-compliance',
  '/enterprise/security-compliance',
  '/enterprise/usage-audit',
  '/enterprise/security-compliance',
  '/enterprise/deployment',
] as const;
const CHAIN_TAG_PATHS = ['/enterprise/integration', '/enterprise/security-compliance', '/enterprise/usage-audit', '/enterprise/pool-verification'] as const;
const CHAIN_PATHS = ['/quickstart', '/enterprise/integration', '/enterprise/usage-audit', '/enterprise/pool-verification'] as const;
const ENTERPRISE_PATHS = ['/status', '/billing/official-pricing', '/enterprise/billing-contract', '/enterprise/deployment'] as const;
/** /status 监控页仅中文，不加语言前缀（与 trust-sections.tsx 一致）。 */
const UNLOCALIZED_PATHS = new Set(['/status']);

function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString().replace(/\(/g, '%28').replace(/\)/g, '%29');
}

/** 首页（/{locale}）的 Markdown 版本，供 Accept: text/markdown 协商与 /index.md 使用。 */
export function createHomeMarkdown(lang: Locale): string {
  const t = homeCopy(lang);
  const at = (path: string) =>
    UNLOCALIZED_PATHS.has(path) ? absoluteUrl(path) : absoluteUrl(localePath(lang, path));

  const heroPoints = t.heroPoints
    .map((point, index) => `- [${point}](${at(HERO_POINT_PATHS[index])})`)
    .join('\n');

  const panels = t.panels
    .map((panel, index) => `- [${panel.title}](${PANEL_HREFS[index]})：${panel.description}`)
    .join('\n');

  const stability = sectionList(t.stabilityTitle, t.stabilityDescription, t.stabilityItems, at('/enterprise/pool-verification'), t.stabilityCta);

  const security = [
    `## ${t.securityTitle}`,
    '',
    t.securityDescription,
    '',
    ...t.securityItems.map(
      (item, index) => `- **${item.title}**：${item.description}（[自行验证](${at(SECURITY_PATHS[index])})）`,
    ),
    '',
    `- [${t.securityCta}](${at('/enterprise/security-compliance')})`,
    '',
  ].join('\n');

  const chain = [
    `## ${t.chainTitle}`,
    '',
    t.chainDescription,
    '',
    t.chainNodes
      .map((node, index) => `- [${node.title}](${at(CHAIN_PATHS[index])})：${node.description}`)
      .join('\n'),
    '',
    t.chainTags.map((tag, index) => `[${tag}](${at(CHAIN_TAG_PATHS[index])})`).join(' · '),
    '',
  ].join('\n');

  const enterprise = [
    `## ${t.enterpriseTitle}`,
    '',
    t.enterpriseDescription,
    '',
    `| ${t.enterpriseHeaders.join(' | ')} |`,
    `| ${t.enterpriseHeaders.map(() => '---').join(' | ')} |`,
    ...t.enterpriseRows.map(
      (row, index) => `| ${row.concern} | ${row.answer} | [${row.proof}](${at(ENTERPRISE_PATHS[index])}) |`,
    ),
    '',
    `- [${t.enterpriseCta}](${at('/enterprise')})`,
    '',
  ].join('\n');

  const steps = [
    `## ${t.stepsTitle}`,
    '',
    t.stepsDescription,
    '',
    ...t.steps.map((step, index) => `${index + 1}. **${step.title}** — ${step.description}`),
    '',
    '```bash',
    `base_url = "${siteConfig.productUrl}/v1"`,
    '# Authorization: Bearer <API Key>',
    '```',
    '',
    `- [${t.stepsCta}](${at('/quickstart')})`,
    '',
  ].join('\n');

  const docEntries = t.docEntries
    .map((entry, index) => `- [${entry.title}](${at(DOC_ENTRY_PATHS[index])})：${entry.description}`)
    .join('\n');

  const clientCount = countClientGuides();
  const languages = LOCALE_ITEMS
    .map(({ name, locale }) => `- [${name}](${absoluteUrl(localePath(locale, '/llms.txt'))})`)
    .join('\n');

  return [
    `# ${t.heroTitleTop} ${t.heroTitleGradient}`,
    '',
    `> ${t.metaDescription}`,
    '',
    t.heroDescription,
    '',
    `- [${t.ctaPrimary}](${siteConfig.productUrl}/sign-up)`,
    `- [${t.ctaSecondary}](${at('/quickstart')})`,
    '',
    heroPoints,
    '',
    `## ${t.metricsSrTitle}`,
    '',
    `- [${t.metricsLabels[0]} 与 ${t.metricsLabels[1]}](${at('/billing/models-list')})`,
    `- [${t.metricsLabels[2]} 与 ${t.metricsLabels[3]}](${absoluteUrl('/status')})`,
    '',
    panels,
    '',
    stability,
    security,
    chain,
    enterprise,
    steps,
    `## ${t.clientsTitle}`,
    '',
    fmt(t.clientsDescription, { count: clientCount }),
    '',
    `- [${fmt(t.clientsCta, { count: clientCount })}](${at('/clients/claude-code')})`,
    '',
    `## ${t.docsTitle}`,
    '',
    t.docsDescription,
    '',
    docEntries,
    '',
    `## ${t.bottomTitle}`,
    '',
    t.bottomDescription,
    '',
    `- [${t.bottomPrimary}](${siteConfig.productUrl}/sign-up)`,
    `- [${t.bottomSecondary}](${at('/enterprise')})`,
    '',
    '## Machine resources',
    '',
    `- [llms.txt](${at('/llms.txt')}) / [llms-full.txt](${at('/llms-full.txt')})`,
    `- [OpenAPI](${absoluteUrl('/openapi.json')}) | [API catalog](${absoluteUrl('/.well-known/api-catalog')})`,
    `- [Status](${absoluteUrl('/status')}) | [Sitemap](${absoluteUrl('/sitemap.xml')})`,
    `- Languages: ${HTML_LANG[lang]}`,
    languages,
    '',
  ].join('\n');
}

/** 稳定性/安全类区块：标题 + 描述 + 要点列表 + CTA。 */
function sectionList(
  title: string,
  description: string,
  items: Array<{ title: string; description: string }>,
  ctaHref: string,
  ctaLabel: string,
): string {
  return [
    `## ${title}`,
    '',
    description,
    '',
    ...items.map((item) => `- **${item.title}**：${item.description}`),
    '',
    `- [${ctaLabel}](${ctaHref})`,
    '',
  ].join('\n');
}
