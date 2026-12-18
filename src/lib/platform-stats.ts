import { createBuildMemo } from './build-memo';

/**
 * 平台统计数据的唯一来源：线上定价接口。
 *
 * 模型和厂商数会随平台上下架变化，硬编码在页面里必然过期，所以统一在构建时
 * 拉取并写进静态产物。接口不可用时回退到 lastKnown，保证构建不因外部服务中断而失败。
 */
const PRICING_API = 'https://aicentos.com/api/pricing';

/**
 * 接口异常时的兜底值，仅用于保证构建成功，不代表实时规模。
 *
 * 口径与 status-models.json 对齐：models 取该白名单条数，vendors 取 fallbackVendors
 * 的长度（两者是仓库内唯一可离线核对的静态数据）。页面上的"9 家 / 87 个"这类
 * 写死文案已全部移除，对外只展示接口实时值，避免兜底值与线上数字互相矛盾。
 */
const lastKnown = { models: 87, vendors: 9 };

export type PlatformStats = {
  models: number;
  vendors: number;
  /** 数据是否来自这次实时拉取（false 表示用了兜底值） */
  live: boolean;
};

type PricingResponse = {
  data?: Array<{ vendor_id?: number }>;
  vendors?: Array<{ id?: number; name?: string }>;
};

const memoPricingPayload = createBuildMemo<PricingResponse>();

/** 首页模型统计与厂商名单共享同一份构建快照。 */
function getPricingPayload(): Promise<PricingResponse> {
  return memoPricingPayload(PRICING_API, async () => {
    const res = await fetch(PRICING_API, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`pricing api responded ${res.status}`);
    const payload = (await res.json()) as PricingResponse;
    const vendorIds = new Set((payload.vendors ?? []).map((vendor) => vendor.id));
    // 与首页成功条件一致：至少有一个模型对应已知厂商。空响应不能固化成快照。
    if (!payload.data?.some((model) => model.vendor_id !== undefined && vendorIds.has(model.vendor_id))) {
      throw new Error('pricing api returned empty payload');
    }
    return payload;
  });
}

export async function getPlatformStats(): Promise<PlatformStats> {
  try {
    const payload = await getPricingPayload();
    const models = payload.data?.length ?? 0;
    const knownVendorIds = new Set((payload.vendors ?? []).map((v) => v.id));
    // 只统计真正挂了模型的厂商，厂商名录里有大量暂无在售模型的条目
    const vendors = new Set(
      (payload.data ?? [])
        .map((m) => m.vendor_id)
        .filter((id): id is number => id !== undefined && knownVendorIds.has(id)),
    ).size;

    if (models === 0 || vendors === 0) throw new Error('pricing api returned empty payload');

    return { models, vendors, live: true };
  } catch (error) {
    console.warn(
      `[platform-stats] 拉取 ${PRICING_API} 失败，回退到兜底值 ${lastKnown.models}/${lastKnown.vendors}：`,
      error instanceof Error ? error.message : error,
    );
    return { models: lastKnown.models, vendors: lastKnown.vendors, live: false };
  }
}

/** 厂商展示名单：按在售模型数排序取前 N 家，名称与接口的 vendor name 对齐。 */
export async function getTopVendors(limit = 9): Promise<string[]> {
  try {
    const payload = await getPricingPayload();
    const nameById = new Map((payload.vendors ?? []).map((v) => [v.id, v.name]));

    const counts = new Map<string, number>();
    for (const model of payload.data ?? []) {
      const name = nameById.get(model.vendor_id);
      if (!name) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([name]) => name);

    return top.length > 0 ? top : fallbackVendors;
  } catch {
    return fallbackVendors;
  }
}

const fallbackVendors = [
  'Google',
  'xAI',
  'OpenAI',
  'Anthropic',
  'Alibaba',
  'DeepSeek',
  '智谱',
  'Moonshot',
  'MiniMax',
];
