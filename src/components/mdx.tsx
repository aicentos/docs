import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ZoomableImage } from './zoomable-image';
import { ClientsDirectory } from './clients-directory';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n';

/**
 * @param lang 当前页面语言。少数 MDX 组件要按语言取数据（如客户端目录页
 *   的页面树），MDX 正文本身拿不到语言，只能由路由在调用时注入。忽略时
 *   按默认语言处理，回退页的正文本来就来自默认语言。
 */
export function getMDXComponents(components?: MDXComponents, lang: Locale = DEFAULT_LOCALE) {
  return {
    ...defaultMdxComponents,
    // Markdown 的 ![alt](src) 默认渲染成 img，这里换成可点击放大的版本。
    // 放在 defaultMdxComponents 之后，覆盖它自带的 img。
    img: ZoomableImage,
    ClientsDirectory: () => <ClientsDirectory lang={lang} />,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
