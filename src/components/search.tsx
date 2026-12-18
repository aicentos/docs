'use client';

import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useDocsSearch } from 'fumadocs-core/search/client';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import { I18nProvider } from 'fumadocs-ui/contexts/i18n';
import { usePathname } from 'fumadocs-core/framework';
import { create as createDb } from 'zbsearch';
import { createCjkTokenizer } from '@/lib/cjk-tokenizer';
import { stripLocalePrefix, type Locale } from '@/lib/i18n';
import { searchFooterText, uiTranslations } from '@/lib/translations';
import { isEmbeddedInPlatform } from '@/components/iframe-link-guard';
import { isOpaqueOrigin } from '@/components/app-link';

// 索引由 `src/app/static.json/[locale]/route.ts` 在构建时按语言分别导出，
// 浏览器端只加载当前语言的那一份，不依赖外部搜索服务，也不需要 API key。
// NEXT_PUBLIC_BASE_PATH 由 next.config.mjs 注入，子路径部署时索引才找得到。
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

// 索引 schema 必须与 fumadocs 服务端的 advancedSchema 一致，否则 load 会失败。
const schema = {
  content: 'string',
  page_id: 'string',
  type: 'string',
  breadcrumbs: 'string[]',
  tags: 'enum[]',
  url: 'string',
  locale: 'enum',
  embeddings: 'vector[512]',
} as const;

/**
 * 按语言取 client。索引文件是「单库」格式（不再套 i18n 外包层），所以这里
 * 不把 locale 传进 staticClient——传了它会去找名为该 locale 的分库，
 * 找不到就退回第一份并打印警告。
 *
 * 这里不额外做缓存：staticClient 内部按 `from` 缓存已加载的库，
 * 重复创建 client 对象不会重复下载或重复建索引。
 */
function getClient(locale: string) {
  return staticClient({
    from: `${basePath}/static.json/${locale}`,
    // 必须与 search-server.ts 用同一个分词器，否则查询切分与索引切分不一致，
    // 中文关键词会一条都搜不到。
    initDB: () => createDb({ schema, components: { tokenizer: createCjkTokenizer() } }),
  });
}

export default function CustomSearchDialog(props: SharedProps) {
  // 搜索弹窗与页面语言 Provider 是兄弟节点，必须从路由独立恢复语言上下文。
  const { lang } = stripLocalePrefix(usePathname());

  return (
    <I18nProvider locale={lang} translations={uiTranslations[lang]}>
      <LocalizedSearchDialog key={lang} locale={lang} {...props} />
    </I18nProvider>
  );
}

function LocalizedSearchDialog({ locale, ...props }: SharedProps & { locale: Locale }) {
  const { search, setSearch, query } = useDocsSearch(
    { client: getClient(locale) },
    // 客户端按索引地址缓存数据；查询依赖与路由语言保持一致。
    [locale],
  );
  const results = query.data !== 'empty' ? query.data : null;

  return (
    <SearchDialog search={search} onSearchChange={setSearch} isLoading={query.isLoading} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList
          items={
            // 平台内嵌或不透明源下，结果改为新标签页打开（external 走 window.open）：
            // 与 IframeLinkGuard 的策略一致；sandbox iframe 里 router.push 拉 RSC 会被 CORS 拦截
            results && (isOpaqueOrigin || isEmbeddedInPlatform())
              ? results.map((item) => ({ ...item, external: true }))
              : results
          }
        />
        <SearchDialogFooter>
          <a
            href="https://aicentos.com"
            rel="noreferrer noopener"
            className="ms-auto text-xs text-fd-muted-foreground"
          >
            {searchFooterText[locale]}
          </a>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  );
}
