import type { Root, Nodes } from 'mdast';
import { gfmToMarkdown } from 'mdast-util-gfm';
import { mdxToMarkdown, type MdxJsxFlowElement, type MdxJsxTextElement } from 'mdast-util-mdx';
import { defaultHandlers, toMarkdown, type Options } from 'mdast-util-to-markdown';

function imageAlt(node: MdxJsxFlowElement | MdxJsxTextElement): string {
  const attribute = node.attributes.find((item) =>
    item.type === 'mdxJsxAttribute' && item.name === 'alt',
  );
  return attribute?.type === 'mdxJsxAttribute' && typeof attribute.value === 'string'
    ? attribute.value : '';
}

// 使用标准 AST 扩展，避免依赖 Fumadocs 的编译内部字段或源文件坐标。
const options: Options = {
  extensions: [gfmToMarkdown(), mdxToMarkdown()],
  handlers: {
    yaml: () => '',
    mdxjsEsm: () => '',
    mdxFlowExpression: () => '',
    mdxTextExpression: () => '',
    mdxJsxFlowElement(node: MdxJsxFlowElement, _parent, state, info) {
      return node.name === 'img'
        ? defaultHandlers.text({ type: 'text', value: imageAlt(node) }, undefined, state, info)
        : state.containerFlow(node, info);
    },
    mdxJsxTextElement(node: MdxJsxTextElement, _parent, state, info) {
      return node.name === 'img'
        ? defaultHandlers.text({ type: 'text', value: imageAlt(node) }, undefined, state, info)
        : state.containerPhrasing(node, info);
    },
    image(node, _parent, state, info) {
      return defaultHandlers.text({ type: 'text', value: node.alt ?? '' }, undefined, state, info);
    },
    imageReference(node, _parent, state, info) {
      return defaultHandlers.text({ type: 'text', value: node.alt ?? '' }, undefined, state, info);
    },
  },
};

/** 仅改写文档引用；表格、代码及行内代码由标准 Markdown/GFM 扩展保留。 */
export function readableMarkdown(tree: Root, resolveLink: (href: string) => string): string {
  const copy = structuredClone(tree);
  function visit(node: Nodes): void {
    if (node.type === 'code' || node.type === 'inlineCode') return;
    if (node.type === 'link' || node.type === 'definition') node.url = resolveLink(node.url);
    if ('children' in node) node.children.forEach(visit);
  }
  visit(copy);
  return toMarkdown(copy, options).trim();
}
