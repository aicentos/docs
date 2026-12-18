'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

export type CodeTab = {
  label: string;
  /** 原始代码，复制用 */
  code: string;
  /** 构建期高亮好的节点 */
  node: ReactNode;
};

/** sandbox iframe 未授予 clipboard-write 时 Clipboard API 会拒绝，退回 execCommand */
function legacyCopy(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

/**
 * Hero 右侧的接入示例窗口（cURL / Python / Node.js）。
 * 高亮在服务端完成，这里只负责 Tab 切换与复制；两种主题下都保持深色。
 */
export function CodeWindow({
  tabs,
  label,
  copyLabel,
  copiedLabel,
}: {
  tabs: CodeTab[];
  label: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const id = useId();
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const select = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    setCopied(false);
    tabRefs.current[next]?.focus();
  };

  const copy = async () => {
    const text = tabs[active].code;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!legacyCopy(text)) return;
    }
    setCopied(true);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <figure
      aria-label={label}
      className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-left shadow-2xl shadow-zinc-950/20"
    >
      <div className="flex items-center border-b border-zinc-800 pr-2">
        <div role="tablist" aria-label={label} className="flex">
          {tabs.map((tab, index) => {
            const selected = index === active;
            return (
              <button
                key={tab.label}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(index)}
                onKeyDown={(event) => {
                  // WAI-ARIA tabs：左右键循环、Home/End 跳首尾；阻止方向键顺带滚动页面
                  const target =
                    event.key === 'ArrowRight'
                      ? index + 1
                      : event.key === 'ArrowLeft'
                        ? index - 1
                        : event.key === 'Home'
                          ? 0
                          : event.key === 'End'
                            ? tabs.length - 1
                            : null;
                  if (target === null) return;
                  event.preventDefault();
                  select(target);
                }}
                className={`relative px-4 py-3 font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none focus-visible:ring-inset ${
                  selected
                    ? 'text-zinc-100 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-brand'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? copiedLabel : copyLabel}
          title={copied ? copiedLabel : copyLabel}
          className="ml-auto inline-flex size-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-4 text-emerald-400" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        // 固定最小高度，三个 Tab 切换时窗口不跳动；shiki 自带的底色让位给窗口底色
        className="min-h-[18.5rem] overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.7] md:text-[13px] [&_pre]:bg-transparent! [&_pre]:outline-none"
      >
        {tabs[active].node}
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </figure>
  );
}
