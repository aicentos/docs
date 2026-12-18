export const appName = 'aicentos';

/**
 * 文档挂在站点根路径下（如 `/quickstart`），不再是 `/docs/quickstart`。
 * 改这里要同步确认 `src/app/(docs)/` 的目录位置，两处必须一致。
 */
export const docsRoute = '/';

/** 文档页的社交分享图路由 */
export const docsImageRoute = '/og';

/** 文档的 Markdown 源码路由（llms.txt 生态用） */
export const docsContentRoute = '/llms.mdx';

export const gitConfig = {
  user: 'aicentos',
  repo: 'docs',
  branch: 'main',
};
