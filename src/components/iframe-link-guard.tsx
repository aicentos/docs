'use client';

import { useEffect } from 'react';

/** 平台主站入口域名；父页面命中其一才视为平台内嵌环境。 */
const PLATFORM_HOSTS = new Set(['aicentos.com', 'www.aicentos.com']);

/**
 * 判定本页是否被平台主站（aicentos.com / www.aicentos.com）iframe 内嵌。
 *
 * 跨域读不到 parent.location，直接父级来源按能力获取：
 * - Chromium/Safari：location.ancestorOrigins 的最后一项是直接父级，
 *   且是浏览上下文属性，iframe 内整页跳转后依然准确；
 * - Firefox 没有该属性，退回 document.referrer（仅 iframe 首帧等于嵌入页
 *   地址），站内整页跳转后拿不到就按未命中处理，宁可不启用也不误伤。
 *
 * 结果在同一文档内不会变化，按文档缓存；服务端恒为 false。
 */
let embeddedInPlatform: boolean | undefined;

export function isEmbeddedInPlatform(): boolean {
  if (typeof window === 'undefined') return false;
  embeddedInPlatform ??= detectEmbeddedInPlatform();
  return embeddedInPlatform;
}

function detectEmbeddedInPlatform(): boolean {
  try {
    if (window.self === window.top) return false;
  } catch {
    // self/top 比较被拒本身就说明处于跨域 iframe
  }

  const ancestors = (
    window.location as unknown as { ancestorOrigins?: ArrayLike<string> }
  ).ancestorOrigins;
  if (ancestors && ancestors.length > 0) {
    try {
      return PLATFORM_HOSTS.has(new URL(ancestors[ancestors.length - 1]).host);
    } catch {
      return false;
    }
  }

  try {
    if (document.referrer) return PLATFORM_HOSTS.has(new URL(document.referrer).host);
  } catch {
    // referrer 可能不是合法 URL，按未命中处理
  }
  return false;
}

/**
 * 平台内嵌时的链接导航：命中平台 iframe 后，除 aicentos.com /
 * www.aicentos.com 平台域名外的一切 http(s) 链接——包括文档站自身的
 * 站内链接——都强制新标签页打开，iframe 保持着陆页不被导航走。平台域名
 * 链接统一在当前标签页的最外层页面打开。
 *
 * 与 AppLink 的不透明源回退互为兜底：AppLink 让站内链接在 sandbox iframe 里
 * 退回原生 <a>（整页导航，不走 Next 客户端路由，也就不触发 RSC 请求的 CORS
 * 预检）；这里再把它们改成新标签页，iframe 始终停在着陆页。
 *
 * 挂在根布局、document 级捕获委托，覆盖首页、文档页与 SiteFooter 的全部 <a>，
 * 之后新增漏写 target="_blank" 的链接也自动受保护。
 */
export function IframeLinkGuard() {
  useEffect(() => {
    if (!isEmbeddedInPlatform()) return;

    const onClick = (event: MouseEvent) => {
      // 修饰键/中键浏览器本就新开标签页；已被处理的事件不重复干预
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      const anchor = (
        target instanceof Element ? target.closest('a[href]') : null
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      let destination: URL;
      try {
        destination = new URL(anchor.href);
      } catch {
        return;
      }
      // 只拦 http(s) 导航，mailto: / javascript: 等交给默认行为
      if (destination.protocol !== 'https:' && destination.protocol !== 'http:') return;

      // 主站链接覆盖已有的 _blank；由浏览器在用户点击时导航外层页面。
      // 父级 sandbox 需允许用户触发的顶层导航。
      if (PLATFORM_HOSTS.has(destination.host)) {
        anchor.target = '_top';
        return;
      }

      // 同页锚点（只变 hash）不弹新页
      if (
        destination.origin === window.location.origin &&
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }
      // capture 阶段改写 target 后由浏览器默认行为开新页，不 preventDefault，
      // 不干扰 Next 路由与其它监听器
      anchor.target = '_blank';
      anchor.relList.add('noopener', 'noreferrer');
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
