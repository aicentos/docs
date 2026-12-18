'use client';

import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ModelDetail } from '@/lib/status';
import { LANGS, buildSample, resolvePath, type Lang } from '@/lib/code-samples';

/** 站点基址与 Key 环境变量名，与 keepalive 模型页保持一致 */
const BASE_URL = 'https://aicentos.com';
const KEY_ENV = 'AICENTOS_API_KEY';

/**
 * API 面板：按端点协议 × 语言生成可复制的调用示例。
 *
 * 端点路径来自 keepalive pricing.supported_endpoint（经 fetchModelDetail 解析成
 * detail.pricing.endpointDefs），与 pricing.model.supported_endpoint_types
 * 求交后得到「该模型实际可用的协议」。
 */
export function ApiPanel({
  model,
  detail,
}: {
  model: { model: string };
  detail: ModelDetail | null;
}) {
  const pricing = detail?.pricing ?? null;

  const endpoints = useMemo(() => {
    if (!pricing) return [];
    return pricing.endpointTypes
      .map((type) => {
        const def = pricing.endpointDefs[type];
        if (!def?.path) return null;
        return {
          type,
          method: def.method || 'POST',
          path: resolvePath(def.path, model.model),
        };
      })
      .filter((e): e is { type: string; method: string; path: string } => e !== null);
  }, [pricing, model.model]);

  const [activeType, setActiveType] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>('curl');
  const [copied, setCopied] = useState(false);

  const active = endpoints.find((e) => e.type === activeType) ?? endpoints[0] ?? null;

  const sample = active
    ? buildSample(lang, {
        baseUrl: BASE_URL,
        keyEnv: KEY_ENV,
        model: model.model,
        type: active.type,
        path: active.path,
      })
    : '';

  const copy = async () => {
    if (!sample) return;
    try {
      await navigator.clipboard.writeText(sample);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // 剪贴板不可用（非 https / 权限拒绝）时静默忽略
    }
  };

  if (endpoints.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-fd-border py-16 text-center text-sm text-fd-muted-foreground">
        暂无该模型的端点信息
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
        <h2 className="text-sm font-semibold">调用示例</h2>

        {/* 端点协议切换 */}
        {endpoints.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-1">
            {endpoints.map((ep) => (
              <button
                key={ep.type}
                type="button"
                onClick={() => setActiveType(ep.type)}
                aria-pressed={active?.type === ep.type}
                className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
                  active?.type === ep.type
                    ? 'bg-fd-primary text-fd-primary-foreground'
                    : 'border border-fd-border text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
                }`}
              >
                {ep.type}
              </button>
            ))}
          </div>
        )}

        {/* 方法与路径 */}
        {active && (
          <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-fd-muted-foreground">
            <span className="rounded bg-fd-muted px-1.5 py-0.5 font-medium text-fd-foreground">
              {active.method}
            </span>
            <span className="break-all">
              {BASE_URL}
              {active.path}
            </span>
          </div>
        )}

        {/* 语言切换 + 复制 */}
        <div className="mt-4 flex flex-wrap items-center gap-1">
          {LANGS.map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => setLang(l.key)}
              aria-pressed={lang === l.key}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
                lang === l.key
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'border border-fd-border text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
              }`}
            >
              {l.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void copy()}
            className="ml-auto inline-flex items-center gap-1 rounded-md border border-fd-border px-2.5 py-1 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="size-3.5" />
                已复制
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="size-3.5" />
                复制
              </>
            )}
          </button>
        </div>

        {/* 代码块 */}
        <pre className="mt-3 overflow-x-auto rounded-xl bg-fd-muted/60 p-4 text-xs leading-relaxed">
          <code className="font-mono">{sample}</code>
        </pre>

        <p className="mt-2 text-xs text-fd-muted-foreground">
          cURL、Python 和 Node.js 示例统一从环境变量{' '}
          <code className="rounded bg-fd-muted px-1 py-0.5 font-mono">{KEY_ENV}</code>{' '}
          读取密钥，请先将其设置为你的 aicentos API Key。
        </p>
      </section>

      {/* 认证说明 */}
      <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
        <h2 className="text-sm font-semibold">认证</h2>
        <div className="mt-3 space-y-2 text-xs leading-relaxed text-fd-muted-foreground">
          <p>
            所有请求需带{' '}
            <code className="rounded bg-fd-muted px-1 py-0.5 font-mono">
              {`Authorization: Bearer $${KEY_ENV}`}
            </code>{' '}
            请求头；Anthropic 格式端点也可用{' '}
            <code className="rounded bg-fd-muted px-1 py-0.5 font-mono">x-api-key</code>，Gemini
            原生端点用 <code className="rounded bg-fd-muted px-1 py-0.5 font-mono">?key=</code>{' '}
            查询参数。
          </p>
          <p>在 aicentos 令牌页生成 Key，可限定模型 / 分组 / IP / 速率。</p>
        </div>
      </section>

      {/* 支持的端点一览 */}
      <section className="rounded-2xl border border-fd-border bg-fd-card p-5">
        <h2 className="text-sm font-semibold">支持的端点</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-fd-muted-foreground">
                <th className="py-2 text-left font-medium">端点类型</th>
                <th className="py-2 text-left font-medium">方法</th>
                <th className="py-2 text-left font-medium">路径</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map((ep) => (
                <tr key={ep.type} className="border-t border-fd-border">
                  <td className="py-2 font-mono text-xs">{ep.type}</td>
                  <td className="py-2">
                    <span className="rounded bg-fd-muted px-1.5 py-0.5 text-xs">{ep.method}</span>
                  </td>
                  <td className="py-2 font-mono text-xs break-all text-fd-muted-foreground">
                    {ep.path}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
