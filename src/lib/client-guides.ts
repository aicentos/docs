import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_LOCALE, type Locale } from './i18n';

/**
 * 首页客户端墙的数据：直接读 content/clients 下 MDX 的 frontmatter。
 *
 * 不经 source（fumadocs loader）：它背后的 .source/server.ts 静态导入了全部
 * 7 种语言的全部 MDX，首页一旦 import 它，next dev 就得先把全站文档编译完
 * 才能出首页。首页只需要标题和图标，读文件足够。
 * 构建期（静态导出）执行，浏览器不加载。
 */

const CONTENT_DIR = join(process.cwd(), 'content');

export type ClientEntry = { slug: string; title: string; icon?: string };

/** 只取单行的 title / icon（客户端页 frontmatter 均为此形式，见 STYLE_GUIDE） */
function readFrontmatter(file: string): { title?: string; icon?: string } {
  const text = readFileSync(file, 'utf8');
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
  const field = (key: string) =>
    new RegExp(`^${key}:\\s*["']?(.+?)["']?\\s*$`, 'm').exec(block)?.[1];
  return { title: field('title'), icon: field('icon') };
}

/** content/clients 下的教程总数（默认语言） */
export function countClientGuides(): number {
  return readdirSync(join(CONTENT_DIR, 'clients')).filter((name) => name.endsWith('.mdx')).length;
}

/**
 * 按 slug 取客户端条目。标题优先取该语言的译文，没有译文时回退中文——与
 * fumadocs 的 fallbackLanguage 行为一致；文件不存在的 slug 直接跳过。
 */
export function getClientEntries(slugs: readonly string[], lang: Locale): ClientEntry[] {
  return slugs.flatMap((slug) => {
    const candidates =
      lang === DEFAULT_LOCALE
        ? [join(CONTENT_DIR, 'clients', `${slug}.mdx`)]
        : [join(CONTENT_DIR, lang, 'clients', `${slug}.mdx`), join(CONTENT_DIR, 'clients', `${slug}.mdx`)];

    for (const file of candidates) {
      try {
        const { title, icon } = readFrontmatter(file);
        if (title) return [{ slug, title, icon }];
      } catch {
        // 该语言没有译文，试下一个候选
      }
    }
    return [];
  });
}
