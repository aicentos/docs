import Link from '@/components/app-link';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { NotFoundTerminal } from '@/components/not-found-terminal';

export const metadata: Metadata = {
  title: '页面不存在',
  // 404 不应被索引
  robots: { index: false, follow: true },
};

const quickLinks = [
  { label: '支持的模型', href: '/billing/models-list' },
  { label: '计费', href: '/billing/pricing' },
  { label: '错误处理', href: '/billing/errors' },
  { label: '客户端接入', href: '/claude-code' },
];

/**
 * 自定义 404。
 *
 * 不这么做的话 Next 会渲染内置的英文空壳页（"This page could not be found."），
 * fumadocs 的词表也覆盖不到它。这里手写中文文案，并复用首页导航保持站点一致。
 *
 * 视觉沿用首页的终端母题：巨型幽灵 404 压底，终端卡实时回显访客访问的路径。
 */
export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="relative flex min-h-[calc(100dvh-56px)] w-full flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
        {/* 氛围：网格底纹 + 光晕 */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--color-fd-foreground)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-fd-foreground)_6%,transparent)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]" />
          <div className="absolute top-1/2 left-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--color-brand)_0%,transparent_65%)] opacity-15 blur-3xl" />
        </div>

        <div className="relative w-full max-w-xl">
          {/* 巨型幽灵 404，压在终端卡后面 */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[4.5rem] left-1/2 -z-10 -translate-x-1/2 text-[9rem] leading-none font-bold tracking-tight text-fd-foreground/[0.06] select-none md:-top-[6rem] md:text-[12rem]"
          >
            404
          </span>

          <NotFoundTerminal />

          <h1 className="mt-10 text-3xl font-bold tracking-tight text-balance md:text-4xl">
            页面不存在
          </h1>
          <p className="mx-auto mt-4 max-w-md text-pretty text-fd-muted-foreground">
            你访问的页面可能已被移除、更名，或暂时不可用。可以从下面的入口重新开始。
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-fd-primary px-7 py-3 text-sm font-semibold text-fd-primary-foreground shadow-lg shadow-fd-primary/25 transition-all hover:bg-fd-primary/90 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background focus-visible:outline-none sm:w-auto"
            >
              返回首页
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
            <Link
              href="/quickstart"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-fd-border bg-fd-background/60 px-7 py-3 text-sm font-semibold backdrop-blur-sm transition-colors hover:border-brand/40 hover:bg-fd-accent focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background focus-visible:outline-none sm:w-auto"
            >
              阅读快速开始
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-fd-border bg-fd-card px-4 py-2 text-sm text-fd-muted-foreground transition-colors hover:border-brand/40 hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
              >
                {link.label}
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </main>
    </HomeLayout>
  );
}
