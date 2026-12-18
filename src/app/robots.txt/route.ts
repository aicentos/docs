import { siteConfig } from '@/lib/site';

export const dynamic = 'force-static';

/**
 * 自定义 robots.txt（替代 Next 的 robots.ts 约定，以输出 Content-Signal 声明）。
 * 规则与原 robots.ts 保持一致：文档与 LLM 全文允许抓取，排除搜索数据与实时接口。
 */
export function GET() {
  const body = [
    'User-Agent: *',
    'Allow: /',
    'Disallow: /static.json/',
    'Disallow: /proxy/status',
    '',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    '',
    `Host: ${siteConfig.url}`,
    `Sitemap: ${new URL('/sitemap.xml', siteConfig.url).toString()}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
