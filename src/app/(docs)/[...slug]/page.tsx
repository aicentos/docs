import { docPageMetadata, getPageMarkdownUrl, source } from '@/lib/source';
import { DEFAULT_LOCALE } from '@/lib/i18n';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { gitConfig } from '@/lib/shared';
import { DocStructuredData } from '@/components/doc-structured-data';
import { ContentUpdated } from '@/components/content-updated';

export default async function Page(props: PageProps<'/[...slug]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocStructuredData page={page} lang={DEFAULT_LOCALE} />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <p className="mb-0 -mt-2 text-xs text-fd-muted-foreground">
        <ContentUpdated page={page} lang={DEFAULT_LOCALE} />
      </p>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/${page.path}`}
        />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents(
            {
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            },
            // 根分组只承载默认语言
            DEFAULT_LOCALE,
          )}
        />
      </DocsBody>
    </DocsPage>
  );
}

export const dynamicParams = false;

/**
 * 根路由组只承载默认语言 zh：loader 的 getPages 不传语言会返回全部语言，
 * 必须显式锁定，否则 /quickstart 会被其余语言的同 slug 页面重复生成。
 */
export async function generateStaticParams() {
  return source.getPages(DEFAULT_LOCALE).map((page) => ({ slug: page.slugs }));
}

export async function generateMetadata(props: PageProps<'/[...slug]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return docPageMetadata(page, DEFAULT_LOCALE);
}
