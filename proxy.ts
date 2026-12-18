import { NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { docsContentRoute, docsRoute } from '@/lib/shared';
import { LOCALE_ITEMS } from '@/lib/i18n';

const { rewrite: rewriteDocs } = rewritePath(
  `${docsRoute}{/*path}`,
  `${docsContentRoute}{/*path}/content.md`,
);
const { rewrite: rewriteSuffix } = rewritePath(
  `${docsRoute}{/*path}.md`,
  `${docsContentRoute}{/*path}/content.md`,
);

// 首页（/ 与各语言首页）的 Markdown 副本挂在 /llms.mdx/[lang/]index/content.md，
// 通用的 {/*path} 规则匹配不到，单独列出（与 _worker.js 的 markdownPath 对齐）。
const HOME_PATTERN = new RegExp(`^/(?:${LOCALE_ITEMS.map(({ locale }) => locale).join('|')})?$`);

export default function proxy(request: NextRequest) {
  const suffix = rewriteSuffix(request.nextUrl.pathname);
  if (suffix) {
    return NextResponse.rewrite(new URL(suffix, request.nextUrl));
  }

  if (isMarkdownPreferred(request)) {
    if (HOME_PATTERN.test(request.nextUrl.pathname)) {
      const locale = request.nextUrl.pathname.slice(1);
      const target = `${docsContentRoute}${locale ? `/${locale}` : ''}/index/content.md`;
      return NextResponse.rewrite(new URL(target, request.nextUrl));
    }

    const result = rewriteDocs(request.nextUrl.pathname);

    if (result) {
      return NextResponse.rewrite(new URL(result, request.nextUrl));
    }
  }

  return NextResponse.next();
}
