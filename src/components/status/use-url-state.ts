'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 把若干 UI 状态同步到 URL query，并可从 URL 反序列化回初始值。
 *
 * 用原生 history.replaceState 而不是 useRouter().replace —— 后者会触发
 * Next 的路由导航与 RSC 请求，对「切个筛选」这种纯 UI 状态过重，还会打断
 * 状态页的轮询。replace 而非 push：筛选变化不该往浏览器历史里堆条目，
 * 否则用户按返回键要退好几步才能离开本页。
 *
 * SSR / 静态导出首帧拿不到 query（window 不存在），故初始值先用 fallback，
 * 挂载后再从 URL 读一次并对齐 —— 与 Next 的 hydration 语义一致。
 */

/** 单字段的解析器：把原始字符串转成合法值；返回 undefined 表示不合法，用 fallback */
type Parser<T> = (raw: string | null, params: URLSearchParams) => T | undefined;

export type UrlStateSpec<T extends Record<string, unknown>> = {
  [K in keyof T]: {
    /** query 参数名，如 'window'。省略则用字段名 */
    param?: string;
    /** 序列化：返回 null / undefined 表示该值为默认态，不写入 URL */
    serialize: (value: T[K]) => string | null | undefined;
    /** 反序列化：返回 undefined 表示无法识别，退回 fallback */
    parse: Parser<T[K]>;
  };
};

/**
 * @param defaults 各字段的默认值。字段值等于默认值时不会出现在 URL 里。
 * @param spec     各字段的 query 名与序列化 / 反序列化方式
 */
export function useUrlState<T extends Record<string, string>>(
  defaults: T,
  spec: UrlStateSpec<T>,
): [T, (patch: Partial<T>) => void] {
  const [state, setState] = useState<T>(defaults);

  // 用 ref 存 defaults / spec，避免调用方每次渲染传新对象字面量导致
  // syncToUrl 的 useCallback 失效、effect 反复执行。
  const defaultsRef = useRef(defaults);
  const specRef = useRef(spec);
  defaultsRef.current = defaults;
  specRef.current = spec;

  const paramOf = useCallback((key: keyof T): string => {
    const s = specRef.current[key];
    return s?.param ?? String(key);
  }, []);

  // 挂载后（以及浏览器前进/后退时）从 URL 读回状态
  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const next = { ...defaultsRef.current };
      for (const key of Object.keys(defaultsRef.current) as Array<keyof T>) {
        const s = specRef.current[key];
        if (!s) continue;
        const parsed = s.parse(params.get(paramOf(key)), params);
        if (parsed !== undefined && parsed !== next[key]) {
          next[key] = parsed;
        }
      }
      // 返回默认 URL 时也要清除旧筛选，避免界面与地址栏不一致。
      setState((previous) =>
        Object.keys(next).every((key) => previous[key] === next[key]) ? previous : next,
      );
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [paramOf]);

  const update = useCallback(
    (patch: Partial<T>) => {
      setState((prev) => {
        const next = { ...prev, ...patch };

        // 只写非默认值，保持 URL 干净（默认态下 /status 就是 /status）
        const params = new URLSearchParams(window.location.search);
        for (const key of Object.keys(next) as Array<keyof T>) {
          const s = specRef.current[key];
          if (!s) continue;
          const param = s.param ?? String(key);
          const serialized = s.serialize(next[key]);
          if (serialized === null || serialized === undefined) params.delete(param);
          else params.set(param, serialized);
        }

        const query = params.toString();
        const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
        window.history.replaceState(null, '', url);

        return next;
      });
    },
    [],
  );

  return [state, update];
}
