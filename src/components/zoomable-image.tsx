'use client';

import { ImageZoom } from 'fumadocs-ui/components/image-zoom';

/**
 * MDX 里的图片点击放大。
 *
 * fumadocs 自带 `ImageZoom`（内部是 react-medium-image-zoom），但它是客户端
 * 组件，而 `getMDXComponents` 在服务端组件树里被调用。这里单独包一层，
 * 只让 img 这一个位置跨客户端边界，不把整张组件表拖过去。
 *
 * 类型上需要收窄：MDX 的 `img` 走 React 原生签名（`src` 可以是 string | Blob），
 * 而 fumadocs 的 `ImageProps` 只接受 string。Markdown 里 `src` 恒为字符串，
 * 所以在边界处断言一次，比放宽下游组件类型更准确。
 */
export function ZoomableImage(props: React.ComponentProps<'img'>) {
  const zoomProps = props as Parameters<typeof ImageZoom>[0];
  return <ImageZoom {...zoomProps} />;
}
