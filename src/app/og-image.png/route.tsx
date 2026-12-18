import { ImageResponse } from 'takumi-js/response';
import { generate as DefaultImage } from 'fumadocs-ui/og/takumi';
import { siteConfig } from '@/lib/site';
import { appName } from '@/lib/shared';

export const revalidate = false;

/**
 * 首页社交分享图。文档页用 /og/[...slug]，这一张固定给站点首页与状态页。
 *
 * 路径带 `.png` 后缀：微信、部分 IM 与旧版抓取器按扩展名判断能否渲染缩略图，
 * 无扩展名的 URL 会被直接丢弃。Cloudflare 也能据此推断 Content-Type，
 * 不再依赖 `_headers` 里手写的 MIME 声明。
 *
 * 用 PNG 而非 WebP：微信内置浏览器与卡片渲染器对 WebP 支持不完整，
 * 会渲染成空白卡（只剩标题和域名）。PNG 体积大一些，但换分享图不出错。
 */
export function GET() {
  return new ImageResponse(
    (
      <DefaultImage
        title={`${appName} 文档`}
        description="一个 API 接入所有大模型 · 统一 OpenAI 协议 · 无需海外账号"
        site={appName}
      />
    ),
    {
      width: 1200,
      height: 630,
      format: 'png',
    },
  );
}

export const alt = siteConfig.name;
