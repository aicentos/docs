'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * 返回顶部按钮。
 *
 * 滚动进度同时驱动两个视觉：
 *   - 圆形填充：用 conic-gradient 按百分比铺一圈进度环
 *   - 底色强度：越往下背景越实，越接近顶部越透明
 *
 * 用 rAF 节流而不是每次 scroll 都 setState —— 长文档滚动事件很密，
 * 直接 setState 会拖慢主线程。
 */

/** 滚动超过这个距离才显示按钮，避免短页面闪一下 */
const SHOW_AFTER_PX = 400;

export function BackToTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  const update = useCallback(() => {
    const scrollTop = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // max 为 0 时（页面不足一屏）视作已到底，避免除零得到 NaN
    const ratio = max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0;

    setProgress(ratio);
    setVisible(scrollTop > SHOW_AFTER_PX);
  }, []);

  useEffect(() => {
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [update]);

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const percent = Math.round(progress * 100);

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={`返回顶部，当前进度 ${percent}%`}
      // 进度未走起来前不占位，也避免读屏器读到隐藏按钮
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      style={{
        // 进度环：已滚过的比例铺品牌色，其余透明
        background: `conic-gradient(var(--color-brand) ${percent}%, transparent ${percent}%)`,
        // 底色强度随进度加深：0% 几乎全透明，100% 完全实心
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(8px)',
      }}
      className="pointer-events-none fixed right-5 bottom-5 z-40 grid size-11 place-items-center rounded-full p-[2px] transition-[opacity,transform] duration-200 data-[visible=false]:pointer-events-none md:right-8 md:bottom-8 data-[visible=true]:pointer-events-auto"
      data-visible={visible}
    >
      <span
        className="grid size-full place-items-center rounded-full border border-fd-border text-fd-foreground backdrop-blur-sm transition-colors hover:text-brand"
        style={{
          // 内圈底色：随进度从半透明过渡到卡片实色
          backgroundColor: `color-mix(in oklab, var(--color-fd-card) ${50 + progress * 50}%, transparent)`,
        }}
      >
        <ArrowUp aria-hidden="true" className="size-4" />
      </span>
    </button>
  );
}
