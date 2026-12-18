import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();
const publicPath = normalizePublicPath(process.env.PUBLIC_PATH);

function normalizePublicPath(value = '/') {
  const path = value.trim();

  if (!path || path === '/') {
    return '/';
  }

  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash.slice(0, -1) : withLeadingSlash;
}

/** @type {import('next').NextConfig} */
const config = {
  // 静态导出只在构建时启用：next build 的 NODE_ENV 恒为 production。
  // next dev 若也处于 export 模式，访问未枚举路径（甚至 /favicon.ico）会被
  // dev server 无条件抛错（Next 硬编码行为），dev 体验极差且无法关闭；
  // 非 export 的 dev 下，未枚举路径正常渲染 not-found 页（dynamicParams=false）。
  output: process.env.NODE_ENV === 'production' ? 'export' : undefined,
  images: {
    unoptimized: true,
  },
  env: {
    // 让客户端拿得到部署子路径（搜索索引等静态资源需要）
    NEXT_PUBLIC_BASE_PATH: publicPath === '/' ? '' : publicPath,
    // Feed 本次生成时间，不用于推断文档的发布或修改时间。
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
  ...(publicPath === '/'
    ? {}
    : {
        basePath: publicPath,
        assetPrefix: `${publicPath}/`,
      }),
  serverExternalPackages: ['@takumi-rs/core'],
  reactStrictMode: true,
};

export default withMDX(config);
