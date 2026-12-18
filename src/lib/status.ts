import { createBuildMemo } from './build-memo';

/**
 * 模型健康面板的数据模型与变换逻辑。
 *
 * 数据来自 https://status.aicentos.com（自建的 keepalive 监控服务）。
 * 生产页面通过 Cloudflare Pages 代理实时拉取，兼容 sandbox iframe 的不透明源；
 * 构建期直接请求上游，抓取快照并生成静态路由参数。
 */

/** 状态接口地址。换部署环境时可用环境变量覆盖。 */
export const STATUS_API =
  process.env.NEXT_PUBLIC_STATUS_API ?? 'https://status.aicentos.com';

/** 状态页原始站点 */
export const statusSiteUrl = STATUS_API;

/** 代理独立于文档 basePath；开发、构建和显式配置上游地址时仍直接请求。 */
function statusApiUrl(endpoint: '/status' | '/overview' | `/model/${string}`): string {
  if (
    typeof window !== 'undefined' &&
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PUBLIC_STATUS_API === undefined
  ) {
    return `/proxy/status${endpoint === '/status' ? '' : endpoint}`;
  }
  return `${STATUS_API.replace(/\/$/, '')}/api${endpoint}`;
}

/** 各系列展示名 */
export const FAMILY_LABELS: Record<string, string> = {
  claude: 'Anthropic Claude',
  openai: 'OpenAI / Codex',
  gemini: 'Google Gemini',
  grok: 'xAI Grok',
  deepseek: 'DeepSeek',
  qwen: '阿里通义千问',
  zhipu: '智谱 GLM',
  moonshot: 'Moonshot Kimi',
  minimax: 'MiniMax',
  xiaomi: '小米 MiMo',
  other: '其它模型',
};

/** 系列展示顺序（按重要性与模型量） */
export const FAMILY_ORDER = [
  'claude',
  'openai',
  'gemini',
  'grok',
  'deepseek',
  'qwen',
  'zhipu',
  'moonshot',
  'minimax',
  'xiaomi',
  'other',
];

/** 系列展示名，未知系列回退为原样并首字母大写 */
export function familyLabelOf(key: string): string {
  return FAMILY_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

/**
 * 延迟超过该值即判为「延迟」，与官方状态页的 12000ms 阈值一致。
 * last_latency 是完整响应耗时，视频/图像类模型天然偏高。
 */
export const LATENCY_WARN_MS = 12_000;

/** 官方状态页「部分服务故障」的坏模型占比阈值 */
const BAD_RATIO_FAULT = 0.3;

/** 时间窗选项。默认 24 小时。 */
export const HISTORY_WINDOWS = [
  { key: '24h', label: '24 小时', hours: 24 },
  { key: '7d', label: '7 天', hours: 168 },
] as const;

export type HistoryWindowKey = (typeof HISTORY_WINDOWS)[number]['key'];

export type ModelState = 'ok' | 'warn' | 'bad';

export type StatusModel = {
  model: string;
  family: string;
  state: ModelState;
  ok: boolean;
  uptime1h: number | null;
  uptime24h: number | null;
  uptime7d: number | null;
  latency: number | null;
  ping: number | null;
  failStreak: number;
};

export type StatusFamily = {
  key: string;
  label: string;
  models: StatusModel[];
  counts: Record<ModelState, number>;
  uptime7d: number | null;
};

export type OverallStatus = {
  key: ModelState;
  text: string;
};

export type StatusSnapshot = {
  families: StatusFamily[];
  models: StatusModel[];
  counts: Record<ModelState, number>;
  overall: OverallStatus;
  uptime7d: number | null;
  intervalSeconds: number | null;
  lastRun: number | null;
  fetchedAt: number;
};

/** 主站定价接口，用于补齐模型的厂商、标签、计费方式等 SEO 元信息 */
export const PRICING_API =
  process.env.NEXT_PUBLIC_PRICING_API ?? 'https://aicentos.com/api/pricing';

export type ModelPricing = {
  modelName: string;
  /** 供应商名称（由 vendor_id 映射而来） */
  vendor: string;
  description: string;
  /** 能力标签，如「文本,推理,视觉」 */
  tags: string[];
  /** 支持的端点协议，如 openai / anthropic / gemini */
  endpoints: string[];
  /** 可用分组 */
  groups: string[];
  /** 计费方式：token=按量，call=按次 */
  billing: 'token' | 'call';
  /** 按量：模型倍率 */
  modelRatio: number | null;
  /** 按量：补全倍率 */
  completionRatio: number | null;
  /** 按次：单次价格（USD） */
  modelPrice: number | null;
};

const memoPricing = createBuildMemo<Map<string, ModelPricing>>();
const memoSnapshot = createBuildMemo<StatusSnapshot>();
const memoOverview = createBuildMemo<OverviewData>();
const memoModel = createBuildMemo<ModelDetail>();

type RawPricingItem = {
  model_name?: string;
  vendor_id?: number;
  description?: string;
  tags?: string;
  quota_type?: number;
  model_ratio?: number;
  model_price?: number;
  completion_ratio?: number;
  enable_groups?: string[];
  supported_endpoint_types?: string[];
};

type RawPricingResponse = {
  data?: RawPricingItem[];
  vendors?: Array<{ id?: number; name?: string }>;
};

/** 拉取主站定价表并转成 { 模型名 -> 元信息 } 的映射 */
export function fetchPricingMap(timeoutMs = 15_000): Promise<Map<string, ModelPricing>> {
  return memoPricing(JSON.stringify([PRICING_API, timeoutMs]), () => loadPricingMap(timeoutMs));
}

async function loadPricingMap(timeoutMs = 15_000): Promise<Map<string, ModelPricing>> {
  const res = await fetch(PRICING_API, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`定价接口返回 ${res.status}`);

  const raw = (await res.json()) as RawPricingResponse;
  const vendorById = new Map((raw.vendors ?? []).map((v) => [v.id, v.name ?? '']));

  const map = new Map<string, ModelPricing>();
  for (const item of raw.data ?? []) {
    const name = item.model_name;
    if (!name) continue;

    map.set(name, {
      modelName: name,
      vendor: vendorById.get(item.vendor_id) ?? '',
      description: item.description?.trim() ?? '',
      tags: (item.tags ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      endpoints: item.supported_endpoint_types ?? [],
      groups: item.enable_groups ?? [],
      billing: item.quota_type === 0 ? 'token' : 'call',
      modelRatio: toNumber(item.model_ratio),
      completionRatio: toNumber(item.completion_ratio),
      modelPrice: toNumber(item.model_price),
    });
  }

  return map;
}

/** /api/model/{name} 的历史点 */
export type HistoryPoint = {
  ts: number;
  ok: boolean;
  latency: number | null;
  ping: number | null;
  detail: string;
};

/** 上游历史点的原始字段名（latency_ms / ping_ms），/api/model 与 /api/overview 一致 */
type RawHistoryPoint = {
  ts?: number;
  ok?: number | boolean;
  latency_ms?: number;
  ping_ms?: number;
  detail?: string;
};

/** 上游事件点的原始字段名 */
type RawEventPoint = { ts?: number; type?: string; text?: string; detail?: string };

/** 单个端点协议的定义（pricing.supported_endpoint 的子项） */
export type EndpointDef = {
  /** 路径，可能含 {model} 占位符，交给 resolvePath 替换 */
  path: string;
  /** HTTP 方法，如 POST */
  method: string;
};

/** SLA 的单个统计窗口。数值字段在样本不足时为 null。 */
export type SlaWindow = {
  /** 窗口内的检测总次数 */
  checks: number | null;
  /** 成功次数 */
  success: number | null;
  /** 失败次数 */
  failed: number | null;
  /** 可用率（百分比，0-100） */
  availability: number | null;
  /** SLO 目标（百分比） */
  slo_target: number | null;
  /** 是否达标 */
  slo_met: boolean | null;
  /** 剩余错误预算（百分点） */
  error_budget_remaining: number | null;
  /** 延迟分位数（毫秒） */
  p50: number | null;
  p95: number | null;
  p99: number | null;
};

/** /api/model/{model} 内嵌以及 /api/sla/{model} 的 SLA 结构（两者同构） */
export type ModelSla = {
  model: string;
  /** 窗口名 -> 统计，如 { '24h': {...}, '7d': {...} } */
  windows: Record<string, SlaWindow>;
  ts: number;
};

/** 详情页用的定价信息，字段名对齐 status.ts 的 camelCase 风格 */
/**
 * 动态计费的一个档位。系数即最终单价（USD / 1M tokens），
 * 已用 12 个真实模型交叉验证：model_ratio × 2 恒等于标准档的 input。
 */
export type PricingTier = {
  /** 档位名，如 standard / long_context / base */
  name: string;
  /** 适用条件的中文说明，如「上下文 > 272K」；无条件的单档为 null */
  condition: string | null;
  /** 输入单价 USD / 1M tokens */
  input: number;
  /** 输出单价 USD / 1M tokens */
  output: number;
  /** 缓存读取单价；表达式未给出时为 null */
  cacheRead: number | null;
  /** 缓存写入单价；表达式未给出时为 null */
  cacheWrite: number | null;
  /** 缓存写入（1 小时留存）单价；大部分模型没有这一项 */
  cacheWrite1h: number | null;
};

/**
 * 叠加在档位价之上的时段乘数。
 *
 * 表达式里有第三种形态：单个 tier(...) 之后跟若干个独立的条件乘数，例如
 *   tier("base", ...) * (weekday(...)&&hour(...) ? 2 : 1) * (hour(...) ? 2 : 1)
 * 表示「基准价 × 各条命中规则的倍数」。倍数可能 >1（高峰加价）也可能 <1（折扣）。
 * 这些规则是并列相乘的，不是互斥的档位，所以单独建模。
 */
export type PricingMultiplier = {
  /** 规则说明，如「周一至周五 09:00 至 12:00」或「工作日 09:00 至 12:00 以外」 */
  condition: string;
  /** 命中时的乘数 */
  factor: number;
};

/** 动态计费的价格模型：基准档位 + 可选的时段乘数规则 */
export type PricingModel = {
  /** 档位（单档或多档） */
  tiers: PricingTier[];
  /** 叠加乘数；无则为空数组 */
  multipliers: PricingMultiplier[];
};

export type ModelPricingDetail = {
  modelName?: string;
  description?: string;
  tags?: string;
  /**
   * 计费方式：
   * - call   按次计费（价格在 modelPrice）
   * - tiered 动态计费（多档位，见 tiers）
   * - token  按量计费（单一倍率）
   */
  billing: 'token' | 'call' | 'tiered';
  /** 按次：单次价格（USD）。按量模型为 0 或 null */
  modelPrice?: number | null;
  /** 动态计费：解析后的档位；非动态计费为空数组 */
  tiers: PricingTier[];
  /** 动态计费：叠加在档位价上的时段乘数；无则为空数组 */
  multipliers: PricingMultiplier[];
  /** 按量：模型倍率 */
  modelRatio?: number | null;
  /** 按量：补全倍率 */
  completionRatio?: number | null;
  /** 缓存命中倍率 */
  cacheRatio?: number | null;
  /** 缓存创建倍率 */
  createCacheRatio?: number | null;
  /** 分组倍率，如 { default: 3, claude: 1.5 } */
  groupRatio: Record<string, number>;
  /** 分组名 -> 人类可读说明（来自主站 usable_group），部分分组没有说明 */
  groupDescriptions: Record<string, string>;
  /** 可用分组 */
  groups: string[];
  /** 支持的端点类型，如 ['openai', 'anthropic'] */
  endpointTypes: string[];
  /** 端点类型 -> 端点定义（来自 supported_endpoint） */
  endpointDefs: Record<string, EndpointDef>;
};

export type ModelDetail = {
  monitor: StatusModel & { family: string };
  history: HistoryPoint[];
  events: Array<{ ts: number; type?: string; text?: string; detail?: string }>;
  pricing: ModelPricingDetail | null;
  /** SLA 聚合；后端未部署该字段时为 null */
  sla: ModelSla | null;
};

type RawModel = {
  model: string;
  ok: boolean;
  state?: number | string;
  lifecycle?: string;
  last_latency?: number;
  last_ping?: number;
  last_ts?: number;
  uptime_1h?: number;
  uptime_24h?: number;
  uptime_7d?: number;
  auto_disabled?: boolean;
  fail_streak?: number;
};

type RawStatus = {
  families?: Record<string, RawModel[]>;
  scheduler_running?: boolean;
  leader?: boolean;
  settings?: { interval?: string; last_run?: string };
};

/** /api/overview 的原始响应：snapshot 内嵌上述结构，另带 history / events / ts */
type RawOverview = RawStatus & {
  snapshot?: RawStatus;
  history?: Record<string, RawHistoryPoint[]>;
  events?: RawEventPoint[];
  ts?: number;
};

/** 轮询间隔上限（秒）：检测间隔可设得很大，页面最多 5 分钟回源一次 */
export const POLL_INTERVAL_CAP_SECONDS = 300;

/** 页面事件列表里的一条（保留上游原始字段） */
export type StatusEvent = { ts: number; type?: string; text?: string; detail?: string };

/** /api/overview 转换后的结构，供状态页一次性取数使用 */
export type OverviewData = {
  snapshot: StatusSnapshot;
  /** 模型名 -> 历史点（已按 ts 升序，字段已改名） */
  histories: Record<string, HistoryPoint[]>;
  events: StatusEvent[];
  ts: number;
};

export function toNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function average(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((sum, v) => sum + v, 0) / valid.length;
}

/**
 * 单个模型的三档判定，复刻官方 status 前端的 classify：
 *   state 为 0 → 下架；请求失败 → 故障；成功但延迟 >12s → 延迟；其余 → 正常。
 */
export function classify(model: RawModel): ModelState {
  if (!model.ok) return 'bad';
  const latency = toNumber(model.last_latency);
  return latency !== null && latency > LATENCY_WARN_MS ? 'warn' : 'ok';
}

/**
 * 是否在面板上展示，复刻官方 status 前端的过滤：
 * 排除已停用（state=0）、自动禁用、已下架（removed / archived）的模型。
 */
export function isVisible(model: RawModel): boolean {
  if (model.state === 0 || model.state === '0') return false;
  if (model.auto_disabled) return false;
  if (model.lifecycle === 'removed' || model.lifecycle === 'archived') return false;
  return true;
}

function toStatusModel(model: RawModel, family: string): StatusModel {
  return {
    model: model.model,
    family,
    state: classify(model),
    ok: Boolean(model.ok),
    uptime1h: toNumber(model.uptime_1h),
    uptime24h: toNumber(model.uptime_24h),
    uptime7d: toNumber(model.uptime_7d),
    latency: toNumber(model.last_latency),
    ping: toNumber(model.last_ping),
    failStreak: model.fail_streak ?? 0,
  };
}

function summarize(models: StatusModel[]): Record<ModelState, number> {
  const counts: Record<ModelState, number> = { ok: 0, warn: 0, bad: 0 };
  for (const model of models) counts[model.state] += 1;
  return counts;
}

/** 由各档计数得出整体状态文案，阈值与官方状态页一致 */
export function deriveOverall(counts: Record<ModelState, number>): OverallStatus {
  const active = counts.ok + counts.warn + counts.bad;
  if (active === 0) return { key: 'ok', text: '暂无在测服务' };

  const badRatio = counts.bad / active;
  if (counts.bad > 0 && badRatio >= 1) return { key: 'bad', text: '服务中断' };
  if (counts.bad > 0 && badRatio >= BAD_RATIO_FAULT) return { key: 'bad', text: '部分服务故障' };
  if (counts.bad > 0) return { key: 'warn', text: '部分服务波动' };
  if (counts.warn > 0) return { key: 'warn', text: '部分服务延迟' };
  return { key: 'ok', text: '所有服务运行正常' };
}

/** 把 /api/status 的原始响应转成页面用的结构 */
export function buildSnapshot(raw: RawStatus, fetchedAt = Date.now()): StatusSnapshot {
  const rawFamilies = raw.families ?? {};

  const keys = [
    ...FAMILY_ORDER.filter((key) => rawFamilies[key]),
    ...Object.keys(rawFamilies).filter((key) => !FAMILY_ORDER.includes(key)),
  ];

  const families: StatusFamily[] = [];
  for (const key of keys) {
    const visible = (rawFamilies[key] ?? []).filter(isVisible);
    if (visible.length === 0) continue;

    const models = visible
      .map((m) => toStatusModel(m, key))
      // 故障优先、其次延迟，让问题模型排在最前
      .sort((a, b) => {
        const rank = { bad: 0, warn: 1, ok: 2 } as const;
        return rank[a.state] - rank[b.state] || a.model.localeCompare(b.model);
      });

    families.push({
      key,
      label: FAMILY_LABELS[key] ?? key,
      models,
      counts: summarize(models),
      uptime7d: average(models.map((m) => m.uptime7d)),
    });
  }

  const models = families.flatMap((f) => f.models);
  const counts = summarize(models);
  const interval = Number(raw.settings?.interval);
  const lastRun = Number(raw.settings?.last_run);

  return {
    families,
    models,
    counts,
    overall: deriveOverall(counts),
    uptime7d: average(models.map((m) => m.uptime7d)),
    intervalSeconds: Number.isFinite(interval) ? interval : null,
    lastRun: Number.isFinite(lastRun) ? lastRun : null,
    fetchedAt,
  };
}

/** 拉取实时状态。客户端轮询与构建时取数共用。 */
export function fetchStatusSnapshot(timeoutMs = 15_000): Promise<StatusSnapshot> {
  const key = JSON.stringify([statusApiUrl('/status'), timeoutMs]);
  return memoSnapshot(key, () => loadStatusSnapshot(timeoutMs));
}

async function loadStatusSnapshot(timeoutMs = 15_000): Promise<StatusSnapshot> {
  const res = await fetch(statusApiUrl('/status'), {
    credentials: 'omit',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`状态接口返回 ${res.status}`);
  const raw = (await res.json()) as RawStatus;
  if (!raw.families) throw new Error('状态接口未返回 families');
  return buildSnapshot(raw);
}

/**
 * 把上游历史点转成页面用的 HistoryPoint：
 * 字段改名 latency_ms -> latency、ping_ms -> ping，按 ts 升序排列。
 * /api/model 与 /api/overview 的历史点结构一致，共享此函数。
 */
export function toHistoryPoints(rawPoints: RawHistoryPoint[] | undefined): HistoryPoint[] {
  return (rawPoints ?? [])
    .filter((p) => typeof p.ts === 'number')
    .map((p) => ({
      ts: p.ts as number,
      ok: Boolean(p.ok),
      latency: toNumber(p.latency_ms),
      ping: toNumber(p.ping_ms),
      detail: p.detail ?? '',
    }))
    .sort((a, b) => a.ts - b.ts);
}

/**
 * 由快照推导页面轮询间隔：取服务端检测间隔与 300 秒中的较小值。
 * interval 缺失或非法时回退 300 秒。
 */
export function pollIntervalMs(snapshot: StatusSnapshot | null): number {
  const seconds = snapshot?.intervalSeconds;
  const bounded =
    seconds !== null && seconds !== undefined && Number.isFinite(seconds) && seconds > 0
      ? Math.min(seconds, POLL_INTERVAL_CAP_SECONDS)
      : POLL_INTERVAL_CAP_SECONDS;
  return bounded * 1000;
}

/**
 * 拉取聚合总览：单请求返回快照 + 各模型历史点 + 事件。
 * 替代「/api/status + 每模型 /api/model/{model}」的扇出取数。
 *
 * `noStore` 只在客户端轮询时开启：接口现在带 public max-age/s-maxage,
 * 不显式绕开浏览器 HTTP 缓存的话，轮询与切回前台刷新会读到陈旧快照。
 * 构建期（静态导出预渲染）必须为 false —— `cache: 'no-store'` 会被 Next
 * 解读成 revalidate:0，导致 /status/[fam] 无法静态预渲染，构建直接失败。
 */
export function fetchOverview(
  hours = 24,
  points = 120,
  timeoutMs = 15_000,
  signal?: AbortSignal,
  noStore = false,
): Promise<OverviewData> {
  const key = JSON.stringify([statusApiUrl('/overview'), hours, points, timeoutMs]);
  return memoOverview(
    key,
    () => loadOverview(hours, points, timeoutMs, signal, noStore),
    // 外部取消和显式实时请求不参与共享，避免一个调用影响其他调用。
    signal !== undefined || noStore,
  );
}

async function loadOverview(
  hours = 24,
  points = 120,
  timeoutMs = 15_000,
  signal?: AbortSignal,
  noStore = false,
): Promise<OverviewData> {
  const url = `${statusApiUrl('/overview')}?hours=${encodeURIComponent(hours)}&points=${encodeURIComponent(points)}`;
  const res = await fetch(url, {
    credentials: 'omit',
    // 构建期不能带任何 cache 指令：`cache: 'no-store'` 会被 Next 解读成
    // revalidate:0，使 /status/[fam] 变成动态路由，静态导出直接构建失败。
    // 默认（不带指令）与 fetchStatusSnapshot 一致，可正常预渲染。
    ...(noStore ? { cache: 'no-store' as const } : {}),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)])
      : AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`总览接口返回 ${res.status}`);

  const raw = (await res.json()) as RawOverview;
  const snapSource = raw.snapshot ?? raw;
  if (!snapSource.families) throw new Error('总览接口未返回 families');

  const histories: Record<string, HistoryPoint[]> = {};
  for (const [model, points_] of Object.entries(raw.history ?? {})) {
    histories[model] = toHistoryPoints(points_);
  }

  return {
    snapshot: buildSnapshot(snapSource, raw.ts ? raw.ts * 1000 : Date.now()),
    histories,
    events: (raw.events ?? [])
      .filter((e): e is RawEventPoint & { ts: number } => typeof e.ts === 'number')
      .map((e) => ({ ts: e.ts, type: e.type, text: e.text, detail: e.detail }))
      .sort((a, b) => b.ts - a.ts),
    ts: raw.ts ?? Date.now() / 1000,
  };
}

/** 把上游的 supported_endpoint 转成 { 类型 -> {path, method} }，非法项直接丢弃。 */
function toEndpointDefs(raw: unknown): Record<string, EndpointDef> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, EndpointDef> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const item = value as { path?: unknown; method?: unknown };
    out[key] = {
      path: typeof item.path === 'string' ? item.path : '',
      method: typeof item.method === 'string' ? item.method : 'POST',
    };
  }
  return out;
}

/**
 * 解析主站动态计费表达式（billing_mode === 'tiered_expr' 时的 billing_expr）。
 *
 * 表达式有三种真实形态，均已实测覆盖：
 *   1. 单档：tier("base", p*10 + c*50 + cr*1 + cc*12.5 + cc1h*20)
 *   2. 长度条件：len > 272000 ? tier("long_context", ...) : tier("standard", ...)
 *   3. 时段条件：((hour("Asia/Shanghai") >= 9 && hour(...) < 12) || ...) ? tier("peak", ...) : tier("off_peak", ...)
 *
 * 系数即最终单价（USD / 1M tokens）—— 已用库内全部 12 个带 p 系数的模型
 * 交叉验证过：model_ratio × 2 恒等于标准档的 p 系数。
 *
 * 条件不硬译成中文：长度条件写成「上下文 > N」，时段条件按 hour() 的字面量
 * 还原成「H:00 至 H:00」并带上时区；无法识别的条件原样返回，避免误译。
 * 任一档解析失败就整体返回空数组，宁可不显示也不显示错的。
 */
export function parseBillingTiers(expr: unknown): PricingModel {
  const empty: PricingModel = { tiers: [], multipliers: [] };
  if (typeof expr !== 'string' || !expr.includes('tier(')) return empty;

  const tiers = parseTierList(expr);
  if (tiers.length === 0) return empty;

  return { tiers, multipliers: parseMultipliers(expr) };
}

/** 解析表达式里全部 tier("name", ...) 调用，逐个还原系数与适用条件。 */
function parseTierList(expr: string): PricingTier[] {
  const matches = [...expr.matchAll(/tier\(\s*"([^"]*)"\s*,\s*([^)]*(?:\([^)]*\)[^)]*)*)\)/g)];
  if (matches.length === 0) return [];

  const tiers: PricingTier[] = [];
  for (const match of matches) {
    const name = match[1];
    const body = match[2];

    // 系数：系数即单价（USD / 1M tokens）。cc1h 必须比 cc 先匹配，
    // 否则 \bcc\b 会先把 cc1h 的 cc 吃掉。
    const coef = (varName: string): number | null => {
      const m = body.match(new RegExp(`\\b${varName}\\s*\\*\\s*([0-9.]+)`));
      return m ? Number(m[1]) : null;
    };
    const input = coef('p');
    const output = coef('c');
    if (input === null || output === null) return []; // 解析失败整体放弃

    tiers.push({
      name,
      condition: tierConditionOf(expr, match.index ?? 0, matches.length),
      input,
      output,
      cacheRead: coef('cr'),
      cacheWrite: coef('cc'),
      cacheWrite1h: coef('cc1h'),
    });
  }
  return tiers;
}

/**
 * 解析叠加在档位价上的时段乘数。
 *
 * 形如 `tier(...) * (条件 ? 2 : 1) * (条件 ? 1 : 0.5)`：每个括号是一条独立规则，
 * 命中时整体相乘。只在这类「tier 之后紧跟 * (... ? N : M)」的结构里解析，
 * 避免把三元分档的内层条件误当成乘数。
 */
function parseMultipliers(expr: string): PricingMultiplier[] {
  // 先去掉分档用的三元部分（tier(...) 本身），只在之后的后缀里找乘数
  const afterFirstTier = expr.slice(expr.indexOf('tier('));
  const close = matchingParen(afterFirstTier, afterFirstTier.indexOf('('));
  if (close < 0) return [];

  const tail = afterFirstTier.slice(close + 1);
  const out: PricingMultiplier[] = [];
  // 匹配 *( 条件 ? N : M )，条件里可能含嵌套括号
  const re = /\*\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\?\s*([0-9.]+)\s*:\s*([0-9.]+)\s*\)/g;
  for (const m of tail.matchAll(re)) {
    const factor = Number(m[2]);
    const fallback = Number(m[3]);
    // factor 为 1（即无条件加价）的规则没有展示价值，跳过
    if (factor === 1 && fallback !== 1) continue;
    out.push({ condition: describeMultiplierCondition(m[1]), factor });
  }
  return out;
}

/** 找到与 open 位置配对的右括号，找不到返回 -1。 */
function matchingParen(s: string, open: number): number {
  if (open < 0) return -1;
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** 把乘数条件还原成人能读的表述。识别不了就原样返回，不猜。 */
function describeMultiplierCondition(cond: string): string {
  const tz = cond.match(/(?:hour|weekday)\("([^"]+)"\)/)?.[1] ?? '';
  const rawHours = [...cond.matchAll(/hour\("([^"]+)"\)\s*(>=|<)\s*([0-9]+)/g)];
  const suffix = tz ? `（${tz}）` : '';

  // 找到 time-range pairs
  const ranges: Array<{ from: number; to: number }> = [];
  for (let i = 0; i + 1 < rawHours.length; i += 2) {
    ranges.push({ from: Number(rawHours[i][3]), to: Number(rawHours[i + 1][3]) });
  }
  if (ranges.length === 0) return cond.trim() || '条件加成';

  const fmt = (r: { from: number; to: number }) =>
    `${String(r.from).padStart(2, '0')}:00 至 ${String(r.to).padStart(2, '0')}:00`;

  // 多个区间时判断是「或」还是「且」：vision-exp 那种是 0-9 / 12-14 / 18-24 三段独立规则，
  // 每段单独成一个乘数，这里只取当前这条规则自己的区间（通常只有一对）。
  const weekdayOnly = /weekday\("([^"]+)"\)/.test(cond) && !/\|\|/.test(cond);
  const label = ranges.map(fmt).join(' 或 ');
  return `${weekdayOnly ? '周一至周五 ' : ''}${label}${suffix}`;
}

/** 判断某个 tier 调用处于三元表达式的哪一支，据此还原它的适用条件。 */
function tierConditionOf(expr: string, at: number, tierCount: number): string | null {
  // 只有多档（三元二选一）才需要条件说明；单档无条件。
  // 注意「档位 × 外部乘数」形态里也有 ?，但那只作用于乘数，不属于档位条件。
  if (tierCount < 2 || !/\?/.test(expr)) return null;

  const question = expr.indexOf('?');
  const isTrueBranch = at > question;

  // 按上下文长度分档。两个档位互为反面，要分别写成 > 与 ≤，
  // 否则两档会显示同一个条件。
  const lenMatch = expr.match(/len\s*>\s*([0-9.]+)/);
  if (lenMatch) {
    const n = Number(lenMatch[1]);
    const threshold = n >= 1000 ? `${Math.round(n / 1000)}K` : `${n}`;
    return isTrueBranch ? `上下文 > ${threshold}` : `上下文 ≤ ${threshold}`;
  }

  // 按时段分档
  const hours = [...expr.matchAll(/hour\("([^"]+)"\)\s*(>=|<)\s*([0-9]+)/g)];
  if (hours.length > 0) {
    const tz = hours[0][1];
    const ranges: string[] = [];
    for (let i = 0; i + 1 < hours.length; i += 2) {
      const from = hours[i][3];
      const to = hours[i + 1][3];
      ranges.push(`${from.padStart(2, '0')}:00 至 ${to.padStart(2, '0')}:00`);
    }
    const inside = ranges.join(' 或 ');
    return isTrueBranch ? `${inside}（${tz}）` : `${inside} 以外（${tz}）`;
  }

  // 形态未知：不猜，返回 null 表示条件未识别
  return null;
}

export function toModelSla(raw: unknown): ModelSla | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as { model?: unknown; windows?: unknown; ts?: unknown };
  const windows: Record<string, SlaWindow> = {};
  if (src.windows && typeof src.windows === 'object') {
    for (const [key, value] of Object.entries(src.windows as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue;
      const w = value as Record<string, unknown>;
      windows[key] = {
        checks: toNumber(w.checks),
        success: toNumber(w.success),
        failed: toNumber(w.failed),
        availability: toNumber(w.availability),
        slo_target: toNumber(w.slo_target),
        slo_met: typeof w.slo_met === 'boolean' ? w.slo_met : null,
        error_budget_remaining: toNumber(w.error_budget_remaining),
        p50: toNumber(w.p50),
        p95: toNumber(w.p95),
        p99: toNumber(w.p99),
      };
    }
  }
  return {
    model: typeof src.model === 'string' ? src.model : '',
    windows,
    ts: toNumber(src.ts) ?? 0,
  };
}

/**
 * 拉取单个模型的详情（含历史点）。
 *
 * 额外带 `sla_windows=24h,7d,30d`:keepalive 的 `/api/model/{model}` 已支持该参数
 * （默认 24h,7d），多取 30d 供详情页切换。老版本后端会忽略未知查询参数，不影响兼容。
 *
 * 本函数在静态导出构建期也会被调用，所有新增字段都按「可能缺失」解析:
 * sla 缺失 -> null，supported_endpoint 缺失 -> {}。
 */
export function fetchModelDetail(model: string, timeoutMs = 15_000): Promise<ModelDetail> {
  const key = JSON.stringify([statusApiUrl(`/model/${encodeURIComponent(model)}`), timeoutMs]);
  return memoModel(key, () => loadModelDetail(model, timeoutMs));
}

async function loadModelDetail(model: string, timeoutMs = 15_000): Promise<ModelDetail> {
  const url = `${statusApiUrl(`/model/${encodeURIComponent(model)}`)}?sla_windows=${encodeURIComponent('24h,7d,30d')}`;
  const res = await fetch(url, {
    credentials: 'omit',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`模型接口返回 ${res.status}`);

  const raw = (await res.json()) as {
    monitor?: RawModel & { family?: string };
    history?: RawHistoryPoint[];
    events?: RawEventPoint[];
    pricing?: {
      model?: {
        model_name?: string;
        description?: string;
        tags?: string;
        quota_type?: number;
        model_price?: number | null;
        billing_mode?: string;
        billing_expr?: string;
        model_ratio?: number | null;
        completion_ratio?: number | null;
        cache_ratio?: number | null;
        create_cache_ratio?: number | null;
        enable_groups?: string[];
        supported_endpoint_types?: string[];
      };
      group_ratio?: Record<string, number> | null;
      usable_group?: Record<string, string> | null;
      supported_endpoint?: Record<string, { path?: string; method?: string }> | null;
    };
    sla?: unknown;
  };

  const monitor = raw.monitor
    ? toStatusModel(raw.monitor, raw.monitor.family ?? '')
    : null;
  if (!monitor) throw new Error('模型接口未返回 monitor');

  const history = toHistoryPoints(raw.history);

  return {
    monitor,
    history,
    events: (raw.events ?? [])
      .filter((e): e is RawEventPoint & { ts: number } => typeof e.ts === 'number')
      .map((e) => ({ ts: e.ts, type: e.type, text: e.text, detail: e.detail }))
      .sort((a, b) => b.ts - a.ts),
    pricing: raw.pricing?.model
      ? (() => {
          const pm = raw.pricing.model!;
          // 计费方式三选一：按次（quota_type≠0）、动态（能解析出档位）、
          // 其余为按量。动态计费必须解析出至少一个档位，否则退回按量展示倍率。
          const model = parseBillingTiers(pm.billing_expr);
          const kind: ModelPricingDetail['billing'] =
            pm.quota_type !== 0 ? 'call' : model.tiers.length > 0 ? 'tiered' : 'token';

          return {
            modelName: pm.model_name,
            description: pm.description,
            tags: pm.tags,
            billing: kind,
            tiers: model.tiers,
            multipliers: model.multipliers,
            modelPrice: toNumber(pm.model_price),
            modelRatio: toNumber(pm.model_ratio),
            completionRatio: toNumber(pm.completion_ratio),
            cacheRatio: toNumber(pm.cache_ratio),
            createCacheRatio: toNumber(pm.create_cache_ratio),
            groupRatio: raw.pricing!.group_ratio ?? {},
            groupDescriptions: raw.pricing!.usable_group ?? {},
            groups: pm.enable_groups ?? [],
            endpointTypes: pm.supported_endpoint_types ?? [],
            endpointDefs: toEndpointDefs(raw.pricing!.supported_endpoint),
          };
        })()
      : null,
    sla: toModelSla(raw.sla),
  };
}

/** 按时间窗裁剪历史点 */
export function sliceHistory(points: HistoryPoint[], hours: number): HistoryPoint[] {
  if (points.length === 0) return points;
  const latest = points[points.length - 1].ts;
  const cutoff = latest - hours * 3600;
  const sliced = points.filter((p) => p.ts >= cutoff);
  // 窗口内点太少时退回全部可用数据，避免图表空掉
  return sliced.length >= 2 ? sliced : points;
}

/** 数据实际覆盖的时长（小时），用于提示用户窗口上限 */
export function historySpanHours(points: HistoryPoint[]): number | null {
  if (points.length < 2) return null;
  return (points[points.length - 1].ts - points[0].ts) / 3600;
}
