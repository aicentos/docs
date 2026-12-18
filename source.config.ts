import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

// You can customize Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: 'content',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: false,
      // 15.5.0 已修复位置移除逻辑，机器正文无需保存源文件坐标。
      includeMDAST: { removePosition: true },
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export default defineConfig();
