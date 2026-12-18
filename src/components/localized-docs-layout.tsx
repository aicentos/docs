import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';
import { AppI18nProvider } from './app-i18n-provider';
import { SiteFooter } from './site-footer';
import { SiteStructuredData } from './doc-structured-data';
import type { Locale } from '@/lib/i18n';

/**
 * 文档区外壳：语言上下文 + DocsLayout + 页脚。
 *
 * 各语言的静态路由目录（src/app/{en,fr,…}/(docs)/layout.tsx）与根分组的
 * 中文文档布局共用这一份，避免六份复制。嵌套的 AppI18nProvider 覆盖根
 * 布局的 zh 默认值（I18nProvider 是纯 context，嵌套即覆盖）。
 */
export function LocalizedDocsLayout({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <AppI18nProvider lang={lang}>
      {/* footer 必须放在 DocsLayout 之外：DocsLayout 的 children 会被渲染进
          侧边栏/正文/TOC 的多列网格里，塞进去会导致它在短页面上被网格挤掉。
          layout-root：iframe 内嵌时 global.css 把高度基准缩到视口减顶栏 */}
      <div className="layout-root flex min-h-screen flex-col">
        {/* 站点级结构化数据（Organization/WebSite/SoftwareApplication）按语言输出；
            放在外壳而非 page 里，状态页等未走文档工厂的页面也能带上 */}
        <SiteStructuredData lang={lang} />
        <div className="flex-1">
          <DocsLayout tree={source.getPageTree(lang)} {...baseOptions()}>
            {children}
          </DocsLayout>
        </div>
        <SiteFooter lang={lang} />
      </div>
    </AppI18nProvider>
  );
}
