/**
 * 只在当前静态构建 worker 内复用 Promise；不写磁盘，也不跨 worker 共享。
 * Next 16.4 在派生 worker 前设置 NEXT_PHASE，worker 继承该环境变量。
 * 浏览器、开发服务器和普通生产服务直接执行，不缓存运行时数据。
 */
export function createBuildMemo<T>() {
  let entries: Map<string, Promise<T>> | undefined;

  return (key: string, load: () => Promise<T>, bypass = false): Promise<T> => {
    if (typeof window !== 'undefined' || process.env.NEXT_PHASE !== 'phase-production-build') {
      entries = undefined;
      return load();
    }
    if (bypass) return load();

    const cache = entries ??= new Map<string, Promise<T>>();
    const existing = cache.get(key);
    if (existing) return existing;

    // 先登记再执行，使并发请求和同步抛错走同一套复用、失败清理逻辑。
    const pending = Promise.resolve().then(load).catch((error: unknown) => {
      if (cache.get(key) === pending) cache.delete(key);
      throw error;
    });
    cache.set(key, pending);
    return pending;
  };
}
