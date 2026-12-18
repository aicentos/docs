'use client';

import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'fumadocs-core/framework';
import { I18nProvider } from 'fumadocs-ui/contexts/i18n';
import {
  DEFAULT_LOCALE,
  LOCALE_ITEMS,
  isLocale,
  stripLocalePrefix,
  type Locale,
} from '@/lib/i18n';
import { uiTranslations } from '@/lib/translations';
import { isOpaqueOrigin } from '@/components/app-link';

/**
 * 站点语言上下文。RootProvider 不传 i18n（词表/语言清单都由这里下发），
 * 根布局以 zh 挂一份，[lang] 路由组再嵌套一份覆盖为当前语言——
 * I18nProvider 是纯 context，嵌套即覆盖，不会产生重复的全局 Provider。
 *
 * onLocaleChange 覆盖 fumadocs 的默认实现，原因有二：
 * 1. 记住用户选择：写入 localStorage('docs-lang')，根路径的语言探测
 *    优先采用它，避免「浏览器是英文但用户手动切回了中文」被再次跳走；
 * 2. 未本地化的区块（/status 监控页等本期仅中文）切语言时会推出不存在的
 *    前缀路径，这里兜底跳到对应语言的首页。
 */
export function AppI18nProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const onLocaleChange = (next: string) => {
    try {
      localStorage.setItem('docs-lang', next);
    } catch {
      // 隐私模式下 localStorage 不可用，仅影响下次访问的默认语言
    }

    // 平台 sandbox iframe（不透明源）里客户端路由拉 RSC 必被 CORS 拦截，改走整页跳转
    const go = (url: string) => (isOpaqueOrigin ? window.location.assign(url) : router.push(url));

    const { path } = stripLocalePrefix(pathname);
    const rest = path.replace(/^\//, '');
    // 未本地化的区块（/status 监控页等本期仅中文）：切语言落到对应语言首页
    if (rest === '' || rest.startsWith('status')) {
      go(next === DEFAULT_LOCALE ? '/' : `/${next}`);
      return;
    }
    go(next === DEFAULT_LOCALE ? `/${rest}` : `/${next}/${rest}`);
  };

  return (
    <I18nProvider
      locale={lang}
      locales={LOCALE_ITEMS.map(({ name, locale }) => ({ name, locale }))}
      translations={uiTranslations[lang]}
      onLocaleChange={(next) => {
        if (isLocale(next)) onLocaleChange(next);
      }}
    >
      {children}
    </I18nProvider>
  );
}
