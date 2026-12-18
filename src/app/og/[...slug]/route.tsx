import { getPageImageUrl, getResourcePage, source } from '@/lib/source';
import { DEFAULT_LOCALE, isLocale, isTranslatedPage, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'takumi-js/response';
import { OgCard, getOgFonts, getSectionTitle } from '@/lib/og';
import { getClientSeoTitle } from '@/lib/client-seo';

export const revalidate = false;

/**
 * 文档页分享图，单路由服务全部语言：
 * - zh（默认语言）：/og/quickstart/image.png
 * - 其余语言：/og/en/quickstart/image.png（语言段由 getPageImageUrl 放在 /og 后）
 *
 * generateStaticParams 只为 zh 与真实翻译的页面生成——回退页内容与 zh
 * 完全一致，复用 zh 的分享图（getResourcePage 归一到 zh 页），避免 OG 图
 * 数量随语言数翻倍；slug 以 join 后去重。
 */
export async function GET(_req: Request, { params }: RouteContext<'/og/[...slug]'>) {
  const { slug } = await params;
  let lang: Locale = DEFAULT_LOCALE;
  let slugs = slug.slice(0, -1);
  if (slugs.length && isLocale(slugs[0]) && slugs[0] !== DEFAULT_LOCALE) {
    lang = slugs[0];
    slugs = slugs.slice(1);
  }

  const page = source.getPage(slugs, lang);
  if (!page || slug[slug.length - 1] !== 'image.png') notFound();

  /*
   * 回退页（vi 缺翻译时渲染的其实是 zh 正文）必须用 zh 的内容与字体：
   * getResourcePage 归一到 zh 页，否则卡片会拿 vi 的字体去渲染中文标题。
   */
  const contentLocale = isTranslatedPage(page, lang) ? lang : DEFAULT_LOCALE;
  const content = getResourcePage(page, lang);
  // 分享图标题与 <title> 对齐：客户端教程页同样带上意图词，社交平台点击率更高
  const title = getClientSeoTitle(content.slugs, content.data.title, contentLocale) ?? content.data.title;

  return new ImageResponse(
    (
      <OgCard
        locale={contentLocale}
        title={title}
        description={content.data.description}
        section={getSectionTitle(content.slugs, contentLocale)}
      />
    ),
    {
      width: 1200,
      height: 630,
      // PNG 一为兼容微信/IM 卡片渲染（WebP 常被丢弃），二为让 URL 带可识别的扩展名
      format: 'png',
      // takumi 不读系统字体，CJK 字形必须显式注册；空数组时退化为内置 Geist
      fonts: await getOgFonts(contentLocale),
    },
  );
}

export function generateStaticParams() {
  const seen = new Set<string>();
  const params: Array<{ slug: string[] }> = [];

  for (const entry of source.getLanguages()) {
    if (!isLocale(entry.language)) continue;
    const lang: Locale = entry.language;
    for (const page of entry.pages) {
      const slug = getPageImageUrl(getResourcePage(page, lang)).segments;
      const key = slug.join('/');
      if (seen.has(key)) continue;
      seen.add(key);
      params.push({ slug });
    }
  }

  return params;
}
