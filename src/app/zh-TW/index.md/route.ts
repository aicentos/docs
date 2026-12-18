import { createHomeMarkdown } from '@/lib/home-markdown';

export const dynamic = 'force-static';
export const revalidate = false;

/** 首页 Markdown 的静态副本（/zh-TW/index.md），Content-Type 由 _headers 声明。 */
export function GET() {
  return new Response(createHomeMarkdown('zh-TW'));
}
