/**
 * 站点级配置。所有 SEO（TDK、OG、sitemap、robots、RSS）共用这一份，
 * 避免域名、站点名散落在多个文件里各写一遍。
 */
export const siteConfig = {
  /** 文档站正式域名，部署到别处时改这里（或设 NEXT_PUBLIC_SITE_URL） */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://docs.aicentos.com',
  name: 'aicentos 文档',
  /** 产品主站，用于跳转控制台、注册等 */
  productUrl: 'https://aicentos.com',
  productName: 'aicentos',
  description:
    'aicentos 是面向开发者的 AI API 中转聚合平台。一个 API Key 统一调用 OpenAI、Anthropic、Google、xAI 等全球顶级大模型，兼容 OpenAI 协议，无需海外账号。',
  keywords: [
    'aicentos',
    'AI API',
    'API 中转',
    'API 聚合',
    'OpenAI API',
    'Claude API',
    'Anthropic API',
    'Gemini API',
    'Grok API',
    'DeepSeek API',
    '大模型 API',
    'LLM API',
    'API 代理',
    'Claude Code 接入',
    'Cursor 配置',
  ],
  locale: 'zh_CN',
  lang: 'zh-CN',
} as const;
