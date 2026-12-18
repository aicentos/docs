'use client';

import { useEffect } from 'react';
import { useTheme } from 'fumadocs-ui/provider/base';

declare global {
  interface Window {
    /** 根布局首帧脚本收下的平台主题（见 layout.tsx），尚未收到时为 undefined */
    __embedTheme?: 'light' | 'dark';
  }
}

/**
 * 平台内嵌时的明暗主题同步。
 *
 * 平台（new-api）在 iframe 加载完成、以及用户切换主题时 postMessage
 * `{ themeMode }`。消息由根布局首帧脚本接收（React 水合前就可能到达），
 * 存到 window.__embedTheme 并派发 `aicentos:embed-theme`；这里在挂载时
 * 补读一次已到达的值，之后跟随事件更新。
 *
 * 不透明源下 next-themes 写不进 localStorage（内部已 try/catch），
 * 主题只在当前页面生效，每次加载都以平台消息为准。
 */
export function EmbedThemeSync() {
  const { setTheme } = useTheme();

  useEffect(() => {
    const apply = () => {
      if (window.__embedTheme) setTheme(window.__embedTheme);
    };
    apply();
    window.addEventListener('aicentos:embed-theme', apply);
    return () => window.removeEventListener('aicentos:embed-theme', apply);
  }, [setTheme]);

  return null;
}
