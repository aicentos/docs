import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from '@/components/app-link';

/**
 * 首页各区块共用的版式部件。视觉取向是企业站的「编辑式」排版：
 * 大号粗体标题、细线分栏、编号列、深色色带，不用光晕和渐变。
 */

/** 首页统一版心 */
export const container = 'mx-auto w-full max-w-[1200px] px-6';

/** 区块主标题 */
export const headingClass =
  'mt-4 text-3xl leading-[1.12] font-bold tracking-tight text-balance md:text-4xl lg:text-5xl';

/** 窄栏（5/12 宽）里的区块标题：大屏封顶 40px，避免中文长句折成三行 */
export const narrowHeadingClass =
  'mt-4 text-3xl leading-[1.15] font-bold tracking-tight text-balance md:text-4xl lg:text-[2.5rem]';

/**
 * 中日文标题按全角标点切成不可拆的短语（inline-block），只在短语之间换行。
 * text-balance 对 CJK 只会按字数均分，常把「出问题」拆成「出问 / 题」；
 * 不含全角标点的文本（英、法、俄、越）原样输出，照常按空格换行。
 */
export function Phrases({ text }: { text: string }) {
  const parts = text.split(/(?<=[，、；：])/);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, index) => (
        <span key={index} className="inline-block">
          {part}
        </span>
      ))}
    </>
  );
}

/** 小标题：方点 + 文字。方点取文字颜色，深色色带上可整体改色 */
export function Eyebrow({ children, className = 'text-brand' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 text-sm font-semibold ${className}`}>
      <span aria-hidden="true" className="size-1.5 shrink-0 bg-current" />
      {children}
    </p>
  );
}

/** 区块开头：左侧小标题 + 大标题，右侧说明与可选操作，底边对齐 */
export function SectionIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
      <div className="lg:col-span-7">
        {typeof eyebrow === 'string' ? <Eyebrow>{eyebrow}</Eyebrow> : eyebrow}
        <h2 className={headingClass}>
          <Phrases text={title} />
        </h2>
      </div>
      <div className="lg:col-span-5">
        <p className="text-pretty text-fd-muted-foreground md:text-lg">{description}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'inverted' | 'ghost-inverted';

const buttonVariant: Record<ButtonVariant, string> = {
  primary:
    'bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/85 focus-visible:ring-fd-ring focus-visible:ring-offset-fd-background',
  secondary:
    'border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent focus-visible:ring-fd-ring focus-visible:ring-offset-fd-background',
  // 以下两种用在 bg-ink 深色色带上
  inverted: 'bg-white text-ink hover:bg-white/90 focus-visible:ring-white/60 focus-visible:ring-offset-ink',
  'ghost-inverted':
    'border border-white/20 text-white hover:bg-white/10 focus-visible:ring-white/60 focus-visible:ring-offset-ink',
};

/** 按钮样式的链接。站内走 AppLink，站外（控制台等）新标签页打开 */
export function ButtonLink({
  href,
  variant,
  external,
  sponsored,
  arrow,
  children,
}: {
  href: string;
  variant: ButtonVariant;
  external?: boolean;
  /** 带推广参数的目标（aff 链接）：加上 sponsored，向搜索引擎声明付费/推广关系 */
  sponsored?: boolean;
  arrow?: boolean;
  children: ReactNode;
}) {
  const className = `home-action group inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-auto ${buttonVariant[variant]}`;
  const inner = (
    <>
      {children}
      {arrow && (
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
        />
      )}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel={sponsored ? 'noreferrer noopener sponsored' : 'noreferrer noopener'}
        className={className}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

/** 品牌色文字链接；站外链接用斜箭头并新标签页打开 */
export function TextLink({ href, external, children }: { href: string; external?: boolean; children: ReactNode }) {
  const className =
    'group inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none';
  const Icon = external ? ArrowUpRight : ArrowRight;
  const inner = (
    <>
      {children}
      <Icon
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={className}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

/** 一行小标签（协议、管控维度、厂商名等） */
export function Chips({ items, label }: { items: readonly { label: string; href: string }[]; label: string }) {
  return (
    <ul aria-label={label} className="mt-5 flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item.label}>
          <Link
            href={item.href}
            className="inline-block rounded-md border border-fd-border bg-fd-card px-2 py-0.5 text-xs text-fd-muted-foreground transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
