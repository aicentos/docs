'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, X } from 'lucide-react';

/**
 * 全站客服入口：悬浮球（根布局挂载，每页可见）点击后弹出微信二维码与微信号。
 *
 * - PC 居中卡片，移动端底部抽屉（同一弹层，断点切换形态）
 * - 二维码图片缺失时自动降级为「微信号搜索」提示，不出现裂图
 * - Esc / 点击遮罩关闭，打开时锁定页面滚动
 * - 联系方式集中在这里，换号只改这一处
 *
 * 另导出 WechatContact（内联按钮 + 弹层）供个别页面在正文里使用。
 */

const DEFAULTS = {
  qrSrc: '/icons/wechat-qrcode.png',
  wechatId: 'dext7r',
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
  qrSrc,
  wechatId,
  email,
}: {
  open: boolean;
  onClose: () => void;
  qrSrc: string;
  wechatId: string;
  email: string;
}) {
  const { copied, copy } = useContactCopy();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [qrOk, setQrOk] = useState(true);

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

        {qrOk ? (
          <>
            <img
              src={qrSrc}
              alt="客服微信二维码"
              width={200}
              height={200}
              onError={() => setQrOk(false)}
              className="mx-auto mt-4 w-44 rounded-lg border border-fd-border"
            />
            <p className="mt-2 text-center text-[11px] text-fd-muted-foreground">
              微信扫码添加 · 或搜索微信号
            </p>
          </>
        ) : (
          <div className="mx-auto mt-4 flex h-44 w-44 items-center justify-center rounded-lg border border-dashed border-fd-border bg-fd-muted/40 px-3 text-center text-xs text-fd-muted-foreground">
            微信搜索下方微信号添加（二维码图片待补充：{qrSrc}）
          </div>
        )}

        <div className="mt-4 space-y-2">
          {copyRow('微信号', wechatId, 'wechat')}
          {copyRow('邮箱', email, 'email', `mailto:${email}`)}
        </div>
      </div>
    </div>
  );
}

/** 悬浮球：挂在根布局，全站每页左下角可见（BackToTop 在右下角，互不遮挡）。 */
export function WechatContactFab({
  qrSrc = DEFAULTS.qrSrc,
  wechatId = DEFAULTS.wechatId,
  email = DEFAULTS.email,
}: {
  qrSrc?: string;
  wechatId?: string;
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
        qrSrc={qrSrc}
        wechatId={wechatId}
        email={email}
      />
    </>
  );
}

/** 内联按钮版：给个别页面在正文里使用（触发同一弹层）。 */
export function WechatContact({
  label = '联系客服',
  qrSrc = DEFAULTS.qrSrc,
  wechatId = DEFAULTS.wechatId,
  email = DEFAULTS.email,
  className = '',
}: {
  label?: string;
  qrSrc?: string;
  wechatId?: string;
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
        qrSrc={qrSrc}
        wechatId={wechatId}
        email={email}
      />
    </>
  );
}
