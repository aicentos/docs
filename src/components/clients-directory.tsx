import Link from 'next/link';
import { source } from '@/lib/source';
import type { Locale } from '@/lib/i18n';

/**
 * /clients 目录页。
 *
 * 从侧边栏页面树取分组与顺序，而不是另写一份清单——清单一旦和 meta.json
 * 分叉，新增客户端就会在目录页里消失，而这种缺失没有任何报错。
 *
 * 只列该语言下真实存在的客户端页；回退页（正文仍是中文）也照常列出，
 * 链接指向自身，与侧边栏行为一致。
 */
export function ClientsDirectory({ lang }: { lang: Locale }) {
  const pages = new Map(
    source
      .getPages(lang)
      .filter((page) => page.slugs[0] === 'clients' && page.slugs.length === 2)
      .map((page) => [page.url, page]),
  );

  // 按「子页面 URL 归属」定位分组，而不是按文件夹名匹配：
  // 文件夹名在其它语言里是翻译后的文案，写死中文会让 /en/clients 整块目录消失。
  const tree = source.getPageTree(lang);
  const clients = tree.children.find(
    (node) =>
      node.type === 'folder' &&
      node.children.some((child) => child.type === 'page' && pages.has(child.url)),
  );
  if (clients?.type !== 'folder') return null;

  // 按页面树顺序切组：separator 开启新组，之后的 page 归入该组
  const groups: Array<{ title: string; items: Array<{ title: string; url: string; description?: string }> }> = [];
  for (const node of clients.children) {
    if (node.type === 'separator') {
      groups.push({ title: typeof node.name === 'string' ? node.name : '', items: [] });
      continue;
    }
    if (node.type !== 'page') continue;
    const page = pages.get(node.url);
    if (!page) continue;
    // 分组之前若还有孤立条目，兜底放进一个无标题组
    if (groups.length === 0) groups.push({ title: '', items: [] });
    groups[groups.length - 1].items.push({
      title: page.data.title,
      url: page.url,
      description: page.data.description,
    });
  }

  return (
    <div className="not-prose my-6 space-y-8">
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <section key={group.title || 'misc'}>
            {group.title ? (
              <h2 className="mb-3 text-sm font-medium tracking-wide text-fd-muted-foreground">
                {group.title}
              </h2>
            ) : null}
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3">
              {group.items.map((item) => (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    className="text-sm text-fd-foreground underline-offset-4 hover:text-brand hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
