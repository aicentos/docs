import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { Inter } from 'next/font/google';
import SearchDialog from '@/components/search';
import { BackToTop } from '@/components/back-to-top';
import { TelegramContactFab } from '@/components/telegram-contact';
import { AppI18nProvider } from '@/components/app-i18n-provider';
import { FrameworkLink } from '@/components/app-link';
import { IframeLinkGuard } from '@/components/iframe-link-guard';
import { EmbedThemeSync } from '@/components/embed-theme-sync';
import { WebMcpTools } from '@/components/webmcp-tools';
import type { Metadata, Viewport } from 'next';
import { siteConfig } from '@/lib/site';
import { organizationNode } from '@/lib/structured-data';

// Inter 只覆盖拉丁字形，中文由系统字体兜底（见 global.css 的字体栈）。
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.productName}`,
  },
  description: siteConfig.description,
  // 不再注入全站统一 keywords：搜索引擎已忽略该标签，且同一串词放在外语页
  // （/en 等）里仍是中文关键词，只有误导没有收益。
  applicationName: siteConfig.productName,
  authors: [{ name: siteConfig.productName, url: siteConfig.productUrl }],
  creator: siteConfig.productName,
  publisher: siteConfig.productName,
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': [
        { url: '/rss.xml', title: `${siteConfig.name} RSS` },
      ],
    },
  },
  openGraph: {
    type: 'website',
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [{ url: '/og-image.png', width: 1200, height: 630, type: 'image/png', alt: siteConfig.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.name,
    description: siteConfig.description,
    images: [{ url: '/og-image.png', width: 1200, height: 630, type: 'image/png', alt: siteConfig.name }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  // Next.js 自动识别 app 目录中的 favicon.ico、icon.png 和 apple-icon.png。
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f0f' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function Layout({ children }: LayoutProps<'/'>) {
  // 根布局无法读取路由语言：只输出与语言无关的 Organization 实体，
  // WebSite / SoftwareApplication 由各语言外壳的 SiteStructuredData 输出。
  // `@id` 与 structured-data.ts 保持一致，跨页才能聚合成同一实体。
  const jsonLd = organizationNode();

  return (
    <html lang={siteConfig.lang} className={inter.variable} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        {/* iframe 内嵌检测须在首帧前同步执行，否则偏移会闪动（样式见 global.css 的 iframe 段）。
            同一段里处理平台 sandbox iframe（不透明源，Origin: null）的两件事：
            1. Cloudflare Pages 自动注入的统计信标会 POST /cdn-cgi/rum，不透明源下必然
               预检失败；预置信标自己的「已加载」标记（load: 'single'）让它直接跳过；
            2. 平台在 iframe onLoad 时 postMessage 主题（{ themeMode }），此刻 React 多半
               还没水合、effect 里的监听器接不到，所以先在这里收下，再由
               EmbedThemeSync 同步给 next-themes。只认平台域名 + 直接父窗口发来的消息。 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement,f=false;try{f=window.self!==window.top}catch(e){f=true}if(!f)return;d.classList.add('in-iframe');if(window.origin==='null')window.__cfBeacon={load:'single'};window.addEventListener('message',function(e){var m=e.data;if(e.source!==window.parent||!m||(m.themeMode!=='light'&&m.themeMode!=='dark'))return;if(!/^https:\\/\\/(www\\.)?aicentos\\.com$/.test(e.origin))return;window.__embedTheme=m.themeMode;window.dispatchEvent(new Event('aicentos:embed-theme'))})})();`,
          }}
        />
        {/* 浏览器语言探测：只在站点根路径触发（已带语言前缀的路径不干预）。
            用户手动切换过语言（localStorage['docs-lang']）则优先采用；
            否则按 navigator.languages 顺序匹配，zh-TW/HK/Hant 归繁体、
            其余 zh 归简体、en/fr/ru/ja/vi 按前缀匹配；找不到就留在中文。
            匹配失败即为中文，无需跳转。 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var seg=location.pathname.split('/').filter(Boolean);var L=['zh','en','fr','ru','ja','vi','zh-TW'];if(seg.length&&L.indexOf(seg[0])>=0)return;if(location.pathname!=='/'&&location.pathname!=='')return;var pick=null;try{var s=localStorage.getItem('docs-lang');if(s&&L.indexOf(s)>=0)pick=s;}catch(e){}if(!pick){var list=navigator.languages||[navigator.language||''];for(var i=0;i<list.length&&!pick;i++){var t=String(list[i]).toLowerCase().replace('_','-');if(t.indexOf('zh')===0){pick=/tw|hk|hant/.test(t)?'zh-TW':'zh';continue;}for(var j=1;j<L.length;j++){if(t.indexOf(L[j].toLowerCase())===0){pick=L[j];break;}}}}if(pick&&pick!=='zh')location.replace('/'+pick+'/'+location.search+location.hash);}catch(e){}})();`,
          }}
        />
        {/* 静态导出下根布局无法按路由设置 <html lang>，首帧前按路径前缀同步 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=location.pathname.split('/').filter(Boolean)[0];var m={en:'en',fr:'fr',ru:'ru',ja:'ja',vi:'vi','zh-TW':'zh-TW'};if(s&&m[s])document.documentElement.lang=m[s];}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          /* 站点级结构化数据由 SiteStructuredData 按页面语言输出（见
             components/doc-structured-data.tsx）。根布局拿不到路由语言，
             这里只保留与语言无关的 Organization 实体，避免每页输出两份 WebSite。 */
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({ '@context': 'https://schema.org', ...jsonLd }).replace(/</g, '\\u003c'),
          }}
        />
        <RootProvider search={{ SearchDialog }} components={{ Link: FrameworkLink }}>
          {/* 根布局固定以 zh 挂语言上下文；[lang] 路由组内再嵌套一层
              AppI18nProvider 覆盖为页面语言（I18nProvider 是纯 context） */}
          <AppI18nProvider lang="zh">{children}</AppI18nProvider>
          <BackToTop />
          <TelegramContactFab />
          <IframeLinkGuard />
          <EmbedThemeSync />
          {/* WebMCP：支持 document.modelContext 的浏览器里把文档读取注册为页面工具 */}
          <WebMcpTools />
        </RootProvider>
      </body>
    </html>
  );
}
