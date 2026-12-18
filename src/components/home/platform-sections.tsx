import { ChevronRight } from 'lucide-react';
import Link from '@/components/app-link';
import type { HomeCopy } from '@/lib/home-copy';
import { localePath, type Locale } from '@/lib/i18n';
import { ButtonLink, Chips, container, Eyebrow, narrowHeadingClass, Phrases, SectionIntro } from './primitives';

const pad = (n: number) => String(n).padStart(2, '0');

/** 网关兼容的三类接口协议，对应 /api 下的三组文档 */
const PROTOCOLS = [
  { label: 'OpenAI', href: '/api/chat/openai/chat-completions' },
  { label: 'Anthropic', href: '/api/chat/claude' },
  { label: 'Gemini', href: '/api/chat/gemini/text' },
] as const;
const CHAIN_TAG_PATHS = [
  '/enterprise/integration',
  '/enterprise/security-compliance',
  '/enterprise/usage-audit',
  '/enterprise/pool-verification',
] as const;

/** 与四个调用链路节点对应，链接到解释该环节的文档。 */
const CHAIN_PATHS = [
  '/quickstart',
  '/enterprise/integration',
  '/enterprise/usage-audit',
  '/enterprise/pool-verification',
] as const;
const titleLinkClass =
  'rounded-sm underline-offset-4 hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none';

/** 调用链路：应用 → 网关 → 治理 → 上游，四个编号节点横向排开 */
export function ChainSection({ t, providers, lang }: { t: HomeCopy; providers: string[]; lang: Locale }) {
  // 与 chainNodes 按下标对应；第一个节点（你的应用）不挂标签
  const chips = [
    null,
    { items: PROTOCOLS.map((item) => ({ ...item, href: localePath(lang, item.href) })), label: t.bentoEndpointsAria },
    { items: t.bentoControlChips.map((label) => ({ label, href: localePath(lang, '/enterprise/security-compliance') })), label: t.bentoControlAria },
    { items: providers.slice(0, 6).map((label) => ({ label, href: localePath(lang, '/billing/models-list') })), label: t.bentoVendorsAria },
  ];

  return (
    <section className="py-20 md:py-28">
      <div className={container}>
        <SectionIntro
          eyebrow={
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              {t.chainTags.map((tag, index) => (
                <li key={tag} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 bg-brand" />
                  <Link href={localePath(lang, CHAIN_TAG_PATHS[index])} className={titleLinkClass}>{tag}</Link>
                </li>
              ))}
            </ul>
          }
          title={t.chainTitle}
          description={t.chainDescription}
        />

        <ol className="mt-12 grid gap-px border-y border-fd-foreground/80 bg-fd-border sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {t.chainNodes.map((node, index) => {
            const chip = chips[index];
            return (
              <li key={node.title} className="relative flex flex-col bg-fd-background py-7 sm:px-6">
                <Link href={localePath(lang, CHAIN_PATHS[index])} className="group block rounded-sm focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none">
                    <span className="font-mono text-sm text-brand">{pad(index + 1)}</span>
                    <h3 className="mt-5 text-lg font-semibold group-hover:text-brand">{node.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{node.description}</p>
                  </Link>
                  {chip && <Chips items={chip.items} label={chip.label} />}
                  {index < t.chainNodes.length - 1 && (
                    <ChevronRight
                      aria-hidden="true"
                      className="absolute top-7 -right-3 z-10 hidden size-6 rounded-full border border-fd-border bg-fd-background p-1 text-fd-muted-foreground lg:block"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    );
  }

  /** 三步接入：左侧说明 + 快速开始按钮，右侧编号步骤 */
  export function StepsSection({ t, lang }: { t: HomeCopy; lang: Locale }) {
    return (
      <section className="border-y border-fd-border bg-fd-card">
        <div className={`${container} grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-5">
            <Eyebrow>{t.stepsEyebrow}</Eyebrow>
            <h2 className={narrowHeadingClass}>
              <Phrases text={t.stepsTitle} />
            </h2>
            <p className="mt-5 text-pretty text-fd-muted-foreground md:text-lg">{t.stepsDescription}</p>
            <div className="mt-8">
              <ButtonLink href={localePath(lang, '/quickstart')} variant="primary" arrow>
                {t.stepsCta}
              </ButtonLink>
            </div>
          </div>

          <ol className="border-t border-fd-foreground/80 lg:col-span-7">
            {t.steps.map((step, index) => (
              <li key={step.title} className="border-b border-fd-border">
                <Link
                  href={index === 0 ? 'https://aicentos.com/sign-up?aff=Yk78' : localePath(lang, '/quickstart')}
                  target={index === 0 ? '_blank' : undefined}
                  rel={index === 0 ? 'noopener noreferrer sponsored' : undefined}
                  className="group grid grid-cols-[3rem_1fr] gap-x-4 rounded-sm py-7 transition-colors hover:bg-fd-accent/30 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                >
                <span className="font-mono text-sm text-brand">{pad(index + 1)}</span>
                <div>
                  <h3 className="text-lg font-semibold group-hover:text-brand">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">{step.description}</p>
                  {index === t.steps.length - 1 && (
                    <code className="mt-4 inline-block max-w-full overflow-x-auto rounded-md border border-fd-border bg-fd-background px-2.5 py-1 font-mono text-xs whitespace-nowrap">
                      base_url = &quot;https://aicentos.com/v1&quot;
                    </code>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
