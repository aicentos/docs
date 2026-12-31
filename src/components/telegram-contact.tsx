'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, X } from 'lucide-react';

/**
 * 全站客服入口：悬浮球（根布局挂载，每页可见）点击后弹出 Telegram 与邮箱。
 *
 * - PC 居中卡片，移动端底部抽屉（同一弹层，断点切换形态）
 * - Esc / 点击遮罩关闭，打开时锁定页面滚动
 * - 联系方式集中在这里，换号只改这一处
 *
 * 另导出 TelegramContact（内联按钮 + 弹层）供个别页面在正文里使用。
 */

const DEFAULTS = {
  telegramHandle: '@aicentos',
  telegramUrl: 'https://t.me/aicentos',
  email: 'aicentos.ai@gmail.com',
};

function useContactCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // http 环境等剪贴板 API 不可用时的兜底
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // 都失败就只提示用户手动复制
      }
      textarea.remove();
    }
    setCopied(key);
    window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1500);
  }, []);
  return { copied, copy };
}

function ContactPopup({
  open,
  onClose,
  telegramHandle,
  telegramUrl,
  email,
}: {
  open: boolean;
  onClose: () => void;
  telegramHandle: string;
  telegramUrl: string;
  email: string;
}) {
  const { copied, copy } = useContactCopy();
  const closeRef = useRef<HTMLButtonElement>(null);

  // 打开时：锁滚动 + 聚焦关闭按钮；关闭时：Esc / 遮罩点击
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const copyRow = (labelText: string, value: string, key: string, href?: string) => (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-fd-border bg-fd-muted/40 px-3 py-2">
      <span className="shrink-0 text-xs text-fd-muted-foreground">{labelText}</span>
      {href ? (
        <a
          href={href}
          {...(href.startsWith('http')
            ? { target: '_blank', rel: 'noreferrer' }
            : {})}
          className="min-w-0 flex-1 truncate font-mono text-sm text-fd-foreground hover:text-brand"
        >
          {value}
        </a>
      ) : (
        <span className="min-w-0 flex-1 truncate font-mono text-sm">{value}</span>
      )}
      <button
        type="button"
        onClick={() => void copy(value, key)}
        aria-label={`复制${labelText}`}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-fd-border text-fd-muted-foreground transition-colors hover:border-brand/40 hover:text-brand"
      >
        {copied === key ? (
          <Check aria-hidden="true" className="size-3.5 text-emerald-500" />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
      </button>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="联系客服"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 [animation:aicentos-fade_.15s_ease-out] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full rounded-t-2xl border border-fd-border bg-fd-background p-5 pb-8 shadow-xl [animation:aicentos-pop_.2s_ease-out] motion-reduce:animate-none sm:max-w-xs sm:rounded-2xl sm:pb-5"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="关闭"
          className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
        >
          <X aria-hidden="true" className="size-4" />
        </button>

        <h3 className="flex items-center gap-2 text-base font-semibold">
          <MessageCircle aria-hidden="true" className="size-4 text-brand" />
          联系客服
        </h3>

        <p className="mt-2 text-sm text-fd-muted-foreground">
          通过 Telegram 或邮箱联系我们。
        </p>

        <div className="mt-4 space-y-2">
          {copyRow('Telegram', telegramHandle, 'telegram', telegramUrl)}
          {copyRow('邮箱', email, 'email', `mailto:${email}`)}
        </div>
      </div>
    </div>
  );
}

/** 悬浮球：挂在根布局，全站每页左下角可见（BackToTop 在右下角，互不遮挡）。 */
export function TelegramContactFab({
  telegramHandle = DEFAULTS.telegramHandle,
  telegramUrl = DEFAULTS.telegramUrl,
  email = DEFAULTS.email,
}: {
  telegramHandle?: string;
  telegramUrl?: string;
  email?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) return;
    triggerRef.current?.focus();
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="联系客服"
        title="联系客服"
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-background/95 py-3 pl-4 pr-4 shadow-lg backdrop-blur-sm transition-colors hover:border-brand/40 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none md:bottom-8 md:left-8"
      >
        <MessageCircle aria-hidden="true" className="size-4 text-brand" />
        <span className="text-sm font-medium text-fd-foreground">客服</span>
      </button>
      <ContactPopup
        open={open}
        onClose={() => setOpen(false)}
        telegramHandle={telegramHandle}
        telegramUrl={telegramUrl}
        email={email}
      />
    </>
  );
}

/** 内联按钮版：给个别页面在正文里使用（触发同一弹层）。 */
export function TelegramContact({
  label = '联系客服',
  telegramHandle = DEFAULTS.telegramHandle,
  telegramUrl = DEFAULTS.telegramUrl,
  email = DEFAULTS.email,
  className = '',
}: {
  label?: string;
  telegramHandle?: string;
  telegramUrl?: string;
  email?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) return;
    triggerRef.current?.focus();
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand-soft px-4 py-2 text-sm font-medium text-brand transition-colors hover:border-brand/60 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${className}`}
      >
        <MessageCircle aria-hidden="true" className="size-4" />
        {label}
      </button>
      <ContactPopup
        open={open}
        onClose={() => setOpen(false)}
        telegramHandle={telegramHandle}
        telegramUrl={telegramUrl}
        email={email}
      />
    </>
  );
}
