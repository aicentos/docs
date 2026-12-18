import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site';
import { familyLabelOf, STATUS_API, type ModelPricing } from '@/lib/status';

/** 状态页统一的 OG 图 */
const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, type: 'image/png' };

/** 总览页 metadata */
export function statusOverviewMetadata(): Metadata {
  return {
    title: '模型状态监控 · 实时可用率与延迟',
    description:
      'aicentos 全部在售模型的实时健康状态：可用率、响应延迟、端点 PING 与检测历史。覆盖 Claude、Gemini、GPT/Codex、Grok、DeepSeek 等主流厂商。',
    keywords: [
      'aicentos 状态',
      'AI 模型可用性',
      '模型监控',
      'API 状态页',
      'Claude 可用性',
      'Gemini 可用性',
      'GPT 可用性',
      'Grok 延迟',
      '模型健康面板',
    ],
    alternates: { canonical: '/status' },
    openGraph: {
      title: 'aicentos 模型状态监控',
      description: '实时查看全部在售模型的可用率、延迟与检测历史。',
      url: '/status',
      images: [{ ...OG_IMAGE, alt: 'aicentos 模型状态监控' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'aicentos 模型状态监控',
      description: '实时查看全部在售模型的可用率、延迟与检测历史。',
      images: [{ ...OG_IMAGE }],
    },
  };
}

/** 分组页 metadata */
export function familyMetadata(fam: string, modelCount?: number): Metadata {
  const label = familyLabelOf(fam);
  const countText = modelCount ? `共 ${modelCount} 个模型，` : '';
  const title = `${label} 模型状态与可用率`;
  const description = `${label} 系列模型的实时健康状态：${countText}查看可用率、响应延迟、端点 PING 与检测历史。`;

  return {
    title,
    description,
    keywords: [label, `${label} 可用率`, `${label} 延迟`, `${label} 状态`, '模型监控', 'aicentos'],
    alternates: { canonical: `/status/${fam}` },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: `/status/${fam}`,
      type: 'website',
      images: [{ ...OG_IMAGE, alt: `${label} 模型状态` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [{ ...OG_IMAGE }] },
  };
}

/** 由模型元信息拼出关键词：模型名、厂商、能力标签、协议 */
function modelKeywords(model: string, pricing: ModelPricing | null, family?: string): string[] {
  const keys = new Set<string>([
    model,
    `${model} 可用率`,
    `${model} 延迟`,
    `${model} 状态`,
    `${model} 监控`,
  ]);

  if (pricing) {
    keys.add(`${model} 价格`);
    keys.add(`${model} 定价`);
    if (pricing.vendor) {
      keys.add(pricing.vendor);
      keys.add(`${pricing.vendor} API`);
    }
    for (const tag of pricing.tags) keys.add(tag);
    if (pricing.endpoints.includes('anthropic')) keys.add('Claude API');
    if (pricing.endpoints.includes('openai')) keys.add('OpenAI 兼容');
  }

  if (family) keys.add(familyLabelOf(family));
  keys.add('aicentos');
  return [...keys].filter(Boolean);
}

/** 由模型元信息拼出结构化描述，作为 description 的兜底 */
function modelDescription(model: string, pricing: ModelPricing | null, family?: string): string {
  if (pricing?.description) return pricing.description;

  const parts: string[] = [];
  if (family) parts.push(`${familyLabelOf(family)} 系列`);
  if (pricing?.vendor) parts.push(`${pricing.vendor} 提供`);
  if (pricing?.tags.length) parts.push(`支持 ${pricing.tags.join('、')}`);

  const head = parts.length > 0 ? `${model} 是 ${parts.join('，')} 的模型。` : '';
  return `${head}查看它的实时可用率、响应延迟与检测历史。`;
}

/**
 * 模型详情页 metadata。
 *
 * description 优先取主站定价表里的模型简介，title 带上「价格」这类高价值词，
 * 便于命中「模型名 + 价格/可用率」的长尾查询。
 */
export function modelMetadata(
  model: string,
  opts: { pricing?: ModelPricing | null; family?: string } = {},
): Metadata {
  const pricing = opts.pricing ?? null;
  const title = `${model} 价格、可用率与延迟监控`;
  const description = modelDescription(model, pricing, opts.family);
  const url = `/status/model/${encodeURIComponent(model)}`;

  return {
    title,
    description,
    keywords: modelKeywords(model, pricing, opts.family),
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url,
      type: 'article',
      images: [{ ...OG_IMAGE, alt: `${model} 状态与价格` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ ...OG_IMAGE }],
    },
  };
}

/**
 * 模型页的结构化数据。
 *
 * 参照 status.aicentos.com 的做法用 schema.org Product —— 让搜索引擎把每个模型
 * 识别为独立条目。这里额外补上 offers（价格）与 category（厂商/能力），
 * 这些字段来自主站定价表，比单纯的 name 更有信息量。
 */
export function modelJsonLd(
  model: string,
  opts: { pricing?: ModelPricing | null; family?: string } = {},
) {
  const pricing = opts.pricing ?? null;
  const url = `${siteConfig.url}/status/model/${encodeURIComponent(model)}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: model,
    category: pricing?.vendor ? `AI Model · ${pricing.vendor}` : 'AI Model',
    description: modelDescription(model, pricing, opts.family),
    brand: { '@type': 'Brand', name: siteConfig.productName },
    url,
    ...(pricing?.tags.length ? { keywords: pricing.tags.join(',') } : {}),
    // 按次计费的模型能给出明确单价；按量的只能给到倍率，不编造价格
    ...(pricing && pricing.billing === 'call' && pricing.modelPrice !== null
      ? {
          offers: {
            '@type': 'Offer',
            price: pricing.modelPrice,
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url,
          },
        }
      : {}),
    ...(opts.family
      ? {
          additionalProperty: [
            { '@type': 'PropertyValue', name: 'family', value: opts.family },
            ...(pricing?.endpoints.length
              ? [{ '@type': 'PropertyValue', name: 'protocols', value: pricing.endpoints.join(',') }]
              : []),
          ],
        }
      : {}),
  };
}

/** 分组页的结构化数据：ItemList 列出该组模型 */
export function familyJsonLd(fam: string, models: string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${familyLabelOf(fam)} 模型列表`,
    numberOfItems: models.length,
    itemListElement: models.slice(0, 100).map((model, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: model,
      url: `${siteConfig.url}/status/model/${encodeURIComponent(model)}`,
    })),
  };
}

/** 状态总览的结构化数据 */
export function statusJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${siteConfig.productName} 模型状态监控`,
    url: `${siteConfig.url}/status`,
    description: 'aicentos 全部在售模型的实时健康状态与检测历史。',
    isPartOf: { '@type': 'WebSite', name: siteConfig.name, url: siteConfig.url },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.productName,
      url: siteConfig.productUrl,
    },
    significantLink: [`${STATUS_API}/api/status`],
  };
}
