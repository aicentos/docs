import { formatContentDate, getContentDates, updatedLabel } from '@/lib/content-dates';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n';
import type { source } from '@/lib/source';

type DocPage = (typeof source)['$inferPage'];

/**
 * 页头的「最后更新于」行。
 *
 * 与 JSON-LD 的 dateModified 读的是同一个 git 时间戳：机器读到的日期和
 * 人眼看到的日期必须一致，否则搜索引擎看到一个"从未更新"的 TechArticle，
 * 而页面底部明明写着最近改过，两者互相打架。
 *
 * 拿不到日期（浅克隆、非 git 部署）就整行不渲染，不留一个空标签。
 */
export function ContentUpdated({ page, lang }: { page: DocPage; lang: Locale }) {
  const dates = getContentDates(page.path);
  if (!dates) return null;

  const locale = lang ?? DEFAULT_LOCALE;
  return (
    <span data-content-updated={formatContentDate(dates.modified)}>
      {updatedLabel(locale)}: <time dateTime={dates.modified}>{formatContentDate(dates.modified)}</time>
    </span>
  );
}
