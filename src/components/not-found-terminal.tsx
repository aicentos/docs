'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * 404 终端卡。静态导出下服务端拿不到真实路径，因此先用占位符渲染、
 * 挂载后回显访客实际访问的地址（避免 hydration 不匹配）。
 */
export function NotFoundTerminal() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const path = mounted ? pathname : '…';

  return (
    <figure
      aria-label="404 响应示例"
      className="relative w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-left shadow-2xl shadow-zinc-950/40"
    >
      <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-3">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-zinc-700" />
        <span aria-hidden="true" className="size-2.5 rounded-full bg-zinc-700" />
        <span aria-hidden="true" className="size-2.5 rounded-full bg-zinc-700" />
        <span className="ml-2 font-mono text-xs text-zinc-500">aicentos — 404</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-400">
          404 NOT_FOUND
        </span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.8] md:p-6">
        <code>
          <span className="text-zinc-500">$ </span>
          <span className="text-zinc-100">curl -I https://docs.aicentos.com</span>
          <span className="text-amber-300/90">{path}</span>
          {'\n\n'}
          <span className="text-zinc-500">{'< '}HTTP/2 404</span>
          {'\n\n'}
          <span className="text-zinc-500">{'{ '}</span>
          <span className="text-sky-300">"error"</span>
          <span className="text-zinc-400">: </span>
          <span className="text-rose-300">"NOT_FOUND"</span>
          <span className="text-zinc-400">, </span>
          <span className="text-sky-300">"message"</span>
          <span className="text-zinc-400">: </span>
          <span className="text-emerald-300/90">"页面不存在或已下线"</span>
          <span className="text-zinc-500">{' }'}</span>
          <span
            aria-hidden="true"
            className="ml-1 inline-block h-4 w-[7px] translate-y-0.5 bg-white/70 align-middle [animation:aicentos-caret_1.1s_steps(1)_infinite]"
          />
        </code>
      </pre>
    </figure>
  );
}
