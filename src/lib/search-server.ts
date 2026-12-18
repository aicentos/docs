import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';
import { createCjkTokenizer } from '@/lib/cjk-tokenizer';
import { LOCALES } from '@/lib/i18n';

/**
 * ZBSearch 站点搜索索引。构建时由 `src/app/static.json/[locale]/route.ts` 按语言分别
 * 导出为静态 JSON，浏览器端用 `staticClient` 只加载当前语言那一份，
 * 不依赖任何外部服务或密钥。
 *
 * loader 启用 i18n 后，createFromSource 自动切换为按 locale 分库的索引
 * （导出格式 { type: 'i18n', data: { zh: …, en: … } }）；路由层再从 data 里
 * 取出单个语言输出，客户端拿到的就是单库格式。
 *
 * 有意保留 localeMap 分库模式，避免生成包含全部语言的单个大文件。
 * 七种语言统一挂 CJK 分词器：它对拉丁文本按普通分词处理，对中日韩文本
 * 做 bigram 切分——关键是服务端建索引与客户端查询必须用同一实现，
 * 否则切分不一致会搜不出结果。
 */
export const searchServer = createFromSource(source, {
  tokenizer: createCjkTokenizer(),
  localeMap: Object.fromEntries(
    LOCALES.map((locale) => [locale, { tokenizer: createCjkTokenizer() }]),
  ),
});
