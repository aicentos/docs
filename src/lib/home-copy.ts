import type { Locale } from './i18n';

/**
 * 首页文案的多语言字典。zh 为基底，其余语言按键覆盖，缺键自动回退中文
 * （未翻译完成的键先显示中文，后续补翻无需改组件）。
 * 插值占位符用 {name}，渲染时经 fmt() 替换。
 */

export type HomeCopy = {
  metaTitle: string;
  metaDescription: string;
  badgeStats: string;
  heroTitleTop: string;
  heroTitleGradient: string;
  heroDescription: string;
  ctaPrimary: string;
  ctaSecondary: string;
  inspectionBadge: string;
  metricsSrTitle: string;
  metricsLabels: [string, string, string, string];
  docsEyebrow: string;
  panels: [
    { title: string; description: string; cta: string },
    { title: string; description: string; cta: string },
    { title: string; description: string; cta: string },
  ];
  bentoVendorsAria: string;
  bentoControlAria: string;
  bentoControlChips: [string, string, string, string];
  docsTitle: string;
  docsDescription: string;
  docEntries: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
  ];
  bottomTitle: string;
  bottomDescription: string;
  bottomPrimary: string;
  bottomSecondary: string;
  /** Hero CTA 下方的三条要点 */
  heroPoints: [string, string, string];
  /** Hero CTA 与要点之间的 Centfox 卡片 */
  centfoxCard: { web: string; guide: string; site: string; description: string };
  /** 代码示例窗口（Tab 切换 cURL / Python / Node.js） */
  codeAria: string;
  copyLabel: string;
  copiedLabel: string;
  /** 三步接入 */
  stepsEyebrow: string;
  stepsTitle: string;
  stepsDescription: string;
  steps: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
  ];
  stepsCta: string;
  /** 客户端墙；{count} 为客户端教程总数 */
  clientsEyebrow: string;
  clientsTitle: string;
  clientsDescription: string;
  clientsCta: string;
  /** 模型实时状态点阵；图例顺序固定为 正常 / 延迟 / 故障 */
  matrixTitle: string;
  matrixHint: string;
  matrixLegend: [string, string, string];
  matrixLoading: string;
  matrixUnavailable: string;
  matrixCta: string;
  bentoEndpointsAria: string;
  /** 调用链路：四个能力标签 + 四个编号节点（应用 → 网关 → 治理 → 上游） */
  chainTags: [string, string, string, string];
  chainTitle: string;
  chainDescription: string;
  chainNodes: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
  ];
  /** 企业关切对照表；各行链接在组件里按下标对应，文案只管展示 */
  enterpriseEyebrow: string;
  enterpriseTitle: string;
  enterpriseDescription: string;
  enterpriseHeaders: [string, string, string];
  enterpriseRows: [
    { concern: string; answer: string; proof: string },
    { concern: string; answer: string; proof: string },
    { concern: string; answer: string; proof: string },
    { concern: string; answer: string; proof: string },
  ];
  enterpriseCta: string;
  /** 稳定性区块：四条机制，右侧配模型状态点阵 */
  stabilityEyebrow: string;
  stabilityTitle: string;
  stabilityDescription: string;
  stabilityItems: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
  ];
  stabilityNote: string;
  stabilityCta: string;
  /** 安全性区块：六条做法 + 一句「把话说准确」的边界声明 */
  securityEyebrow: string;
  securityTitle: string;
  securityDescription: string;
  securityItems: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
  ];
  securityNote: string;
  securityCta: string;
};

const zh: HomeCopy = {
  metaTitle: '企业级大模型 API 中转聚合平台',
  metaDescription:
    'aicentos 是面向开发者与企业的 AI API 中转聚合平台。一个 API Key 统一调用 OpenAI、Anthropic、Google、xAI 等主流大模型，上游为自建官方账号池、直连厂商官方 API，多账号兜底自动故障转移，可用率实时公开，支持对公合同与私有化部署。',
  badgeStats: '企业级 · {models} 个在售模型 · {vendors} 家主流厂商',
  heroTitleTop: '企业级大模型',
  heroTitleGradient: 'API 接入网关',
  heroDescription:
    'aicentos 是面向开发者与企业的 AI API 中转聚合平台。一个 API Key 统一调用 OpenAI、Anthropic、Google、xAI 等主流大模型；上游为自建官方账号池、直连厂商官方 API，多账号兜底与自动故障转移，可用率实时公开。',
  ctaPrimary: '开始使用',
  ctaSecondary: '阅读文档',
  inspectionBadge: '实时巡检运行中',
  metricsSrTitle: '平台数据',
  metricsLabels: ['在售模型', '模型厂商', '近 24 小时可用率', '平均响应延迟'],
  docsEyebrow: '文档导航',
  panels: [
    {
      title: '状态面板',
      description: '各模型健康巡检实时可视：可用率、响应延迟与端点 PING。',
      cta: '打开状态面板',
    },
    {
      title: '模型列表',
      description: '全部在售模型的价格与规格，按厂商分组，接入前对照查询。',
      cta: '查看模型列表',
    },
    {
      title: '排行榜',
      description: '今日模型用量排名与份额变化，看看大家都在用什么。',
      cta: '查看今日排行榜',
    },
  ],
  bentoVendorsAria: '已接入厂商',
  bentoControlAria: '管控维度',
  bentoControlChips: ['IP 白名单', '模型白名单', '额度上限', '过期时间'],
  docsTitle: '开始阅读文档',
  docsDescription: '从接入到计费，所有细节都在这里。',
  docEntries: [
    { title: '快速开始', description: '注册、充值、拿到 Key，跑通第一个请求' },
    { title: '支持的模型', description: '在售模型清单与对应 model 参数' },
    { title: '接口文档', description: '聊天、图像、视频接口的原生格式调用' },
    { title: '客户端接入', description: 'Claude Code、Cursor、Codex、Cherry Studio 配置' },
  ],
  bottomTitle: '把大模型接入纳入企业治理',
  bottomDescription: '先在线注册试用，自助能力与对公客户完全一致；需要合同、发票或私有化部署，随时联系我们。',
  bottomPrimary: '进入控制台',
  bottomSecondary: '企业合作',
  heroPoints: ['自建官方账号池，多账号兜底切换', '正文不落日志，密钥可控', '对公合同 · 私有化部署'],
  centfoxCard: {
    web: '打开 Web 版',
    guide: '接入指南',
    site: 'Centfox 官网',
    description: '在桌面上审查代码、处理文档。保持电脑在线，配对后就能在浏览器里查看进度、继续对话。',
  },
  codeAria: '接入示例代码',
  copyLabel: '复制代码',
  copiedLabel: '已复制',
  stepsEyebrow: '三步接入',
  stepsTitle: '从注册到第一个响应，只要三步',
  stepsDescription: '不换 SDK，不改业务代码。拿到 Key、换掉 Base URL，原来的调用方式照常工作。',
  steps: [
    { title: '注册账户', description: '在 aicentos.com 注册并充值，按量计费，余额永不过期。' },
    { title: '创建 API Key', description: '在控制台生成密钥，可按需设置额度、模型白名单与过期时间。' },
    { title: '替换 Base URL', description: '把 SDK 或客户端的 Base URL 指向 aicentos，其余代码保持不变。' },
  ],
  stepsCta: '查看快速开始',
  clientsEyebrow: '客户端生态',
  clientsTitle: '你常用的工具，开箱即用',
  clientsDescription: '{count} 款 AI 编码工具与聊天客户端的图文配置教程，填上 Key 就能用。',
  clientsCta: '查看全部 {count} 款接入教程',
  matrixTitle: '模型实时状态',
  matrixHint: '每个方块是一个在测模型，悬停查看详情',
  matrixLegend: ['正常', '延迟', '故障'],
  matrixLoading: '正在获取实时巡检数据…',
  matrixUnavailable: '实时数据暂时无法获取，可前往状态面板查看',
  matrixCta: '打开完整状态面板',
  bentoEndpointsAria: '支持的接口协议',
  chainTags: ['统一接入', '密钥治理', '调用可观测', '自动容灾'],
  chainTitle: '一条清晰的调用链路',
  chainDescription: '业务侧只对接一个入口，权限、记录与成本边界留在网关，上游模型按需切换。',
  chainNodes: [
    { title: '你的应用', description: 'SDK、客户端与 Agent 工作流，调用方式保持不变' },
    { title: 'aicentos 网关', description: '统一 Base URL，兼容三大主流接口协议' },
    { title: '治理与观测', description: '密钥多维管控，用量明细与审计记录可查' },
    { title: '上游模型', description: '自建官方账号池，直连官方 API，多账号兜底' },
  ],
  enterpriseEyebrow: '企业级',
  enterpriseTitle: '企业关心的事，都能自己验证',
  enterpriseDescription: '稳定性、价格、合作主体与数据边界，每一项都给出做法和可核查的入口。',
  enterpriseHeaders: ['关心的事', '我们的做法', '自行验证'],
  enterpriseRows: [
    { concern: '稳不稳', answer: '自建官方账号池，多账号兜底、失败自动切换', proof: '状态监控' },
    { concern: '贵不贵', answer: '倍率对照官方原价公开列示，没有隐藏倍率', proof: '官方定价对照' },
    { concern: '会不会中途消失', answer: '公司主体对接，可签合同、对公转账、开具发票', proof: '合同与对公结算' },
    { concern: '数据能不能不出边界', answer: '支持私有化部署，明细与审计记录留在你的数据库', proof: '私有化部署' },
  ],
  enterpriseCta: '了解企业级服务',
  stabilityEyebrow: '稳定性',
  stabilityTitle: '自建官方账号池，多账号兜底自动切换',
  stabilityDescription: '上游是平台自建的官方账号池，全部直连厂商官方 API；同一个模型挂多个账号，某条失败时请求自动重试到下一个账号，不需要你改任何配置。',
  stabilityItems: [
    { title: '单条异常自动切换', description: '某个账号返回失败时，请求自动重试到同一模型的下一个账号。' },
    { title: '优先级与权重', description: '稳定、低延迟的账号排在前，按权重分流。' },
    { title: '自动隔离与恢复', description: '持续失败的账号自动停用，恢复正常后自动重新纳入。' },
    { title: '跨分组重试', description: 'auto 分组可在分组之间重试，进一步降低单点失败的影响。' },
  ],
  stabilityNote: '状态点阵来自真实巡检，与状态面板同源。',
  stabilityCta: '了解上游冗余机制',
  securityEyebrow: '安全性',
  securityTitle: '数据范围压到最小，权限收在你手里',
  securityDescription: '传输链路加密，日志只记元数据、不存正文；每把密钥独立设限，谁在何时做了什么都有记录。',
  securityItems: [
    { title: '全站 HTTPS', description: '控制台与 API 强制 TLS 加密传输，不提供明文入口。' },
    { title: '正文不落日志', description: '用量日志只记模型、token 数、耗时等元数据，不存请求与响应正文。' },
    { title: '密钥多维管控', description: '额度上限、模型白名单、IP 白名单、有效期，可随时吊销重发。' },
    { title: '独立审计记录', description: '登录、安全、操作、令牌四类事件，独立于用量日志保留。' },
    { title: '账号安全', description: '二次验证与备份码；改密或权限变更后，已登录会话立即失效。' },
    { title: '私有化部署', description: '网关部署在你的环境，调用明细与审计记录留在你自己的数据库。' },
  ],
  securityNote: '把话说准确：aicentos 是转发型网关，请求在上游需要还原为原文，所以这里不是端到端加密。',
  securityCta: '阅读数据安全与合规',
};

const en: HomeCopy = {
  metaTitle: 'Enterprise-grade LLM API Gateway',
  metaDescription:
    'aicentos is an AI API aggregation platform for developers and enterprises. One API Key for OpenAI, Anthropic, Google, xAI and more — a self-built official account pool connecting directly to vendor APIs, with multi-account fallback and automatic failover, plus live availability, contracts and private deployment.',
  badgeStats: 'Enterprise-grade · {models} models · {vendors} vendors',
  heroTitleTop: 'Enterprise-grade',
  heroTitleGradient: 'LLM API gateway',
  heroDescription:
    'aicentos is an AI API aggregation platform for developers and enterprises. One API Key for OpenAI, Anthropic, Google, xAI and more — an official-direct upstream pool with multi-account fallback, and availability published live.',
  ctaPrimary: 'Get started',
  ctaSecondary: 'Read the docs',
  inspectionBadge: 'Live checks running',
  metricsSrTitle: 'Platform data',
  metricsLabels: ['Models on sale', 'Vendors', '24h availability', 'Avg latency'],
  docsEyebrow: 'Docs',
  panels: [
    {
      title: 'Status panel',
      description: 'Live health checks for every model: availability, latency and endpoint PING.',
      cta: 'Open status panel',
    },
    {
      title: 'Model list',
      description: 'Prices and specs of every model on sale, grouped by vendor.',
      cta: 'Browse model list',
    },
    {
      title: 'Rankings',
      description: "Today's model usage rankings and share shifts.",
      cta: "View today's rankings",
    },
  ],
  bentoVendorsAria: 'Integrated vendors',
  bentoControlAria: 'Control dimensions',
  bentoControlChips: ['IP allowlist', 'Model allowlist', 'Quota limit', 'Expiry'],
  docsTitle: 'Start reading the docs',
  docsDescription: 'Everything from onboarding to billing is documented here.',
  docEntries: [
    { title: 'Quickstart', description: 'Sign up, top up, grab a key, run your first request' },
    { title: 'Supported models', description: 'Models on sale and their model parameters' },
    { title: 'API reference', description: 'Native-format calls for chat, image and video' },
    { title: 'Client setup', description: 'Claude Code, Cursor, Codex, Cherry Studio configs' },
  ],
  bottomTitle: 'Bring LLM access under enterprise governance',
  bottomDescription:
    'Start with a self-serve account — the same capabilities our contract customers get. Need a contract, invoices or private deployment? Talk to us anytime.',
  bottomPrimary: 'Open the console',
  bottomSecondary: 'Enterprise',
  heroPoints: ['Official-direct upstream pool, automatic failover', 'No prompts in logs, scoped keys', 'Contracts · private deployment'],
  centfoxCard: {
    web: 'Open Centfox Web',
    guide: 'Setup guide',
    site: 'Centfox website',
    description:
      'Review code and work on documents on your desktop. Keep your computer online, pair once, then check progress and continue the conversation from your browser.',
  },
  codeAria: 'Integration code sample',
  copyLabel: 'Copy code',
  copiedLabel: 'Copied',
  stepsEyebrow: 'Three steps',
  stepsTitle: 'From sign-up to first response in three steps',
  stepsDescription:
    'No new SDK, no code rewrites. Get a key, swap the base URL, and your existing calls keep working.',
  steps: [
    {
      title: 'Create an account',
      description: 'Sign up at aicentos.com and top up. Pay as you go; your balance never expires.',
    },
    {
      title: 'Create an API Key',
      description: 'Generate a key in the console, with optional quota, model allowlist and expiry.',
    },
    {
      title: 'Swap the Base URL',
      description: 'Point your SDK or client at aicentos. Everything else stays the same.',
    },
  ],
  stepsCta: 'Read the quickstart',
  clientsEyebrow: 'Ecosystem',
  clientsTitle: 'Works with the tools you already use',
  clientsDescription:
    'Step-by-step setup guides for {count} AI coding tools and chat clients — paste your key and go.',
  clientsCta: 'Browse all {count} setup guides',
  matrixTitle: 'Live model status',
  matrixHint: 'Each square is a monitored model — hover for details',
  matrixLegend: ['Operational', 'Slow', 'Down'],
  matrixLoading: 'Fetching live health checks…',
  matrixUnavailable: 'Live data is unavailable right now — check the status panel',
  matrixCta: 'Open the full status panel',
  bentoEndpointsAria: 'Supported API protocols',
  chainTags: ['Unified access', 'Key governance', 'Observability', 'Auto failover'],
  chainTitle: 'One clear path for every call',
  chainDescription:
    'Your apps talk to one endpoint. Access, records and cost boundaries live in the gateway; upstream models switch on demand.',
  chainNodes: [
    { title: 'Your apps', description: 'SDKs, clients and agent workflows — calls stay the same' },
    { title: 'aicentos gateway', description: 'One Base URL, compatible with the three major API protocols' },
    { title: 'Governance', description: 'Fine-grained key controls, usage details and audit logs' },
    { title: 'Upstream models', description: 'Self-built official account pool, direct vendor API access, multi-account fallback' },
  ],
  enterpriseEyebrow: 'Enterprise',
  enterpriseTitle: 'What enterprises ask — verify it yourself',
  enterpriseDescription:
    'Reliability, pricing, the company behind it and data boundaries: each comes with how we handle it and where to check.',
  enterpriseHeaders: ['The question', 'How we handle it', 'Verify it'],
  enterpriseRows: [
    { concern: 'Is it reliable?', answer: 'Self-built official account pool with multi-account fallback and automatic failover', proof: 'Status monitor' },
    { concern: 'Is the pricing fair?', answer: 'Multipliers listed against official prices, no hidden markups', proof: 'Official pricing' },
    { concern: 'Will you be around?', answer: 'A registered company: contracts, bank transfer and invoices', proof: 'Contracts & invoicing' },
    { concern: 'Can data stay in our boundary?', answer: 'Private deployment keeps usage and audit records in your database', proof: 'Private deployment' },
  ],
  enterpriseCta: 'Explore enterprise services',
  stabilityEyebrow: 'Reliability',
  stabilityTitle: 'A self-built official account pool with automatic failover',
  stabilityDescription:
    'Upstreams are our own pool of official accounts connecting straight to vendor APIs. Each model sits behind several accounts, and a failing one is retried on the next automatically — nothing to configure on your side.',
  stabilityItems: [
    { title: 'Automatic failover', description: 'When an account returns an error, the request is retried on the next account for the same model.' },
    { title: 'Priority and weights', description: 'Stable, low-latency accounts go first, with weighted traffic splitting.' },
    { title: 'Isolation and recovery', description: 'Accounts that keep failing are disabled, then re-enabled once healthy.' },
    { title: 'Cross-group retries', description: 'The auto group can retry across groups to further limit single points of failure.' },
  ],
  stabilityNote: 'The status grid shows real health checks, from the same source as the status page.',
  stabilityCta: 'How upstream redundancy works',
  securityEyebrow: 'Security',
  securityTitle: 'Minimal data, and access control stays with you',
  securityDescription:
    'Encrypted in transit; logs keep metadata only, never request or response bodies. Every key has its own limits, and who did what, when, stays on record.',
  securityItems: [
    { title: 'HTTPS everywhere', description: 'Console and API enforce TLS. There is no plaintext endpoint.' },
    { title: 'No prompts in logs', description: 'Usage logs keep metadata such as model, tokens and latency — never request or response bodies.' },
    { title: 'Scoped API keys', description: 'Quota, model allowlist, IP allowlist and expiry; revoke and reissue anytime.' },
    { title: 'Separate audit trail', description: 'Sign-in, security, operation and token events, retained apart from usage logs.' },
    { title: 'Account security', description: 'Two-factor auth with backup codes; sessions end when passwords or roles change.' },
    { title: 'Private deployment', description: 'Run the gateway and audit records in your own environment.' },
  ],
  securityNote:
    'To be precise: aicentos is a forwarding gateway. Requests must be restored to plaintext upstream, so this is not end-to-end encryption.',
  securityCta: 'Read data security & compliance',
};

const zhTw: HomeCopy = {
  metaTitle: '企業級大模型 API 中轉聚合平台',
  metaDescription:
    'aicentos 是面向開發者與企業的 AI API 中轉聚合平台。一組 API Key 統一調用 OpenAI、Anthropic、Google、xAI 等主流大模型，上游為自建官方帳號池、直連廠商官方 API，多帳號兜底自動容錯切換，可用率即時公開，支援對公合約與私有化部署。',
  badgeStats: '企業級 · {models} 個在售模型 · {vendors} 家主流廠商',
  heroTitleTop: '企業級大模型',
  heroTitleGradient: 'API 接入閘道',
  heroDescription:
    'aicentos 是面向開發者與企業的 AI API 中轉聚合平台。一組 API Key 統一調用 OpenAI、Anthropic、Google、xAI 等主流大模型；上游為自建官方帳號池、直連廠商官方 API，多帳號兜底與自動容錯切換，可用率即時公開。',
  ctaPrimary: '開始使用',
  ctaSecondary: '閱讀文件',
  inspectionBadge: '即時巡檢執行中',
  metricsSrTitle: '平台資料',
  metricsLabels: ['在售模型', '模型廠商', '近 24 小時可用率', '平均回應延遲'],
  docsEyebrow: '文件導覽',
  panels: [
    {
      title: '狀態面板',
      description: '各模型健康巡檢即時可視：可用率、回應延遲與端點 PING。',
      cta: '開啟狀態面板',
    },
    {
      title: '模型清單',
      description: '全部在售模型的價格與規格，按廠商分組，接入前對照查詢。',
      cta: '查看模型清單',
    },
    {
      title: '排行榜',
      description: '今日模型用量排名與份額變化，看看大家都在用什麼。',
      cta: '查看今日排行榜',
    },
  ],
  bentoVendorsAria: '已接入廠商',
  bentoControlAria: '管控維度',
  bentoControlChips: ['IP 白名單', '模型白名單', '額度上限', '到期時間'],
  docsTitle: '開始閱讀文件',
  docsDescription: '從接入到計費，所有細節都在這裡。',
  docEntries: [
    { title: '快速開始', description: '註冊、儲值、拿到 Key，跑通第一個請求' },
    { title: '支援的模型', description: '在售模型清單與對應 model 參數' },
    { title: '介面文件', description: '聊天、圖像、影片介面的原生格式調用' },
    { title: '用戶端接入', description: 'Claude Code、Cursor、Codex、Cherry Studio 設定' },
  ],
  bottomTitle: '把大模型接入納入企業治理',
  bottomDescription: '先在線註冊試用，自助能力與對公客戶完全一致；需要合約、發票或私有化部署，隨時聯絡我們。',
  bottomPrimary: '進入控制台',
  bottomSecondary: '企業合作',
  heroPoints: ['自建官方帳號池，多帳號兜底切換', '正文不落日誌，金鑰可控', '對公合約 · 私有化部署'],
  centfoxCard: {
    web: '開啟 Web 版',
    guide: '接入指南',
    site: 'Centfox 官網',
    description: '在桌面上審查程式碼、處理文件。保持電腦在線，配對後就能在瀏覽器裡查看進度、繼續對話。',
  },
  codeAria: '接入範例程式碼',
  copyLabel: '複製程式碼',
  copiedLabel: '已複製',
  stepsEyebrow: '三步接入',
  stepsTitle: '從註冊到第一個回應，只要三步',
  stepsDescription: '不換 SDK，不改業務程式碼。拿到 Key、換掉 Base URL，原本的呼叫方式照常運作。',
  steps: [
    { title: '註冊帳戶', description: '在 aicentos.com 註冊並儲值，按量計費，餘額永不過期。' },
    { title: '建立 API Key', description: '在控制台產生金鑰，可依需求設定額度、模型白名單與到期時間。' },
    { title: '替換 Base URL', description: '把 SDK 或用戶端的 Base URL 指向 aicentos，其餘程式碼保持不變。' },
  ],
  stepsCta: '查看快速開始',
  clientsEyebrow: '用戶端生態',
  clientsTitle: '你常用的工具，開箱即用',
  clientsDescription: '{count} 款 AI 編碼工具與聊天用戶端的圖文設定教學，填上 Key 就能用。',
  clientsCta: '查看全部 {count} 款接入教學',
  matrixTitle: '模型即時狀態',
  matrixHint: '每個方塊是一個在測模型，懸停查看詳情',
  matrixLegend: ['正常', '延遲', '故障'],
  matrixLoading: '正在取得即時巡檢資料…',
  matrixUnavailable: '即時資料暫時無法取得，可前往狀態面板查看',
  matrixCta: '開啟完整狀態面板',
  bentoEndpointsAria: '支援的介面協議',
  chainTags: ['統一接入', '金鑰治理', '調用可觀測', '自動容災'],
  chainTitle: '一條清晰的呼叫鏈路',
  chainDescription: '業務端只對接一個入口，權限、紀錄與成本邊界留在閘道，上游模型按需切換。',
  chainNodes: [
    { title: '你的應用', description: 'SDK、用戶端與 Agent 工作流，呼叫方式保持不變' },
    { title: 'aicentos 閘道', description: '統一 Base URL，相容三大主流介面協議' },
    { title: '治理與觀測', description: '金鑰多維管控，用量明細與審計紀錄可查' },
    { title: '上游模型', description: '自建官方帳號池，直連官方 API，多帳號兜底' },
  ],
  enterpriseEyebrow: '企業級',
  enterpriseTitle: '企業在意的事，都能自己驗證',
  enterpriseDescription: '穩定性、價格、合作主體與資料邊界，每一項都給出做法和可核查的入口。',
  enterpriseHeaders: ['在意的事', '我們的做法', '自行驗證'],
  enterpriseRows: [
    { concern: '穩不穩', answer: '自建官方帳號池，多帳號兜底、失敗自動切換', proof: '狀態監控' },
    { concern: '貴不貴', answer: '倍率對照官方原價公開列示，沒有隱藏倍率', proof: '官方定價對照' },
    { concern: '會不會中途消失', answer: '公司主體對接，可簽約、對公轉帳、開立發票', proof: '合約與對公結算' },
    { concern: '資料能不能不出邊界', answer: '支援私有化部署，明細與審計紀錄留在你的資料庫', proof: '私有化部署' },
  ],
  enterpriseCta: '了解企業級服務',
  stabilityEyebrow: '穩定性',
  stabilityTitle: '自建官方帳號池，多帳號兜底自動切換',
  stabilityDescription: '上游是平台自建的官方帳號池，全部直連廠商官方 API；同一個模型掛多個帳號，某條失敗時請求自動重試到下一個帳號，不需要你改任何設定。',
  stabilityItems: [
    { title: '單條異常自動切換', description: '某個帳號回應失敗時，請求自動重試到同一模型的下一個帳號。' },
    { title: '優先級與權重', description: '穩定、低延遲的帳號排在前，按權重分流。' },
    { title: '自動隔離與恢復', description: '持續失敗的帳號自動停用，恢復正常後自動重新納入。' },
    { title: '跨分組重試', description: 'auto 分組可在分組之間重試，進一步降低單點失敗的影響。' },
  ],
  stabilityNote: '狀態點陣來自真實巡檢，與狀態面板同源。',
  stabilityCta: '了解上游備援機制',
  securityEyebrow: '安全性',
  securityTitle: '資料範圍壓到最小，權限收在你手裡',
  securityDescription: '傳輸鏈路加密，日誌只記中繼資料、不存正文；每把金鑰獨立設限，誰在何時做了什麼都有紀錄。',
  securityItems: [
    { title: '全站 HTTPS', description: '控制台與 API 強制 TLS 加密傳輸，不提供明文入口。' },
    { title: '正文不落日誌', description: '用量日誌只記模型、token 數、耗時等中繼資料，不存請求與回應正文。' },
    { title: '金鑰多維管控', description: '額度上限、模型白名單、IP 白名單、有效期限，可隨時撤銷重發。' },
    { title: '獨立審計紀錄', description: '登入、安全、操作、權杖四類事件，獨立於用量日誌保留。' },
    { title: '帳號安全', description: '二次驗證與備份碼；改密或權限變更後，已登入工作階段立即失效。' },
    { title: '私有化部署', description: '閘道部署在你的環境，呼叫明細與審計紀錄留在你自己的資料庫。' },
  ],
  securityNote: '把話說準確：aicentos 是轉發型閘道，請求在上游需要還原為原文，所以這裡不是端到端加密。',
  securityCta: '閱讀資料安全與合規',
};

const fr: HomeCopy = {
  metaTitle: 'Passerelle API LLM de niveau entreprise',
  metaDescription:
    'aicentos est une plateforme d’agrégation d’API d’IA pour les développeurs et les entreprises. Une seule clé API pour OpenAI, Anthropic, Google, xAI et plus — redondance en amont avec bascule automatique, disponibilité publiée en temps réel, contrats et déploiement privé.',
  badgeStats: 'Niveau entreprise · {models} modèles en vente · {vendors} grands fournisseurs',
  heroTitleTop: 'Passerelle API LLM',
  heroTitleGradient: 'de niveau entreprise',
  heroDescription:
    'aicentos est une plateforme d’agrégation d’API d’IA pour les développeurs et les entreprises. Une seule clé API pour appeler OpenAI, Anthropic, Google, xAI et plus ; redondance en amont, bascule automatique et disponibilité publiée en temps réel.',
  ctaPrimary: 'Commencer',
  ctaSecondary: 'Lire la documentation',
  inspectionBadge: 'Contrôles en direct',
  metricsSrTitle: 'Données de la plateforme',
  metricsLabels: ['Modèles en vente', 'Fournisseurs', 'Disponibilité 24 h', 'Latence moyenne'],
  docsEyebrow: 'Docs',
  panels: [
    {
      title: 'Panneau d’état',
      description:
        'Contrôles de santé en temps réel pour chaque modèle : disponibilité, latence et PING des points de terminaison.',
      cta: 'Ouvrir le panneau d’état',
    },
    {
      title: 'Liste des modèles',
      description: 'Prix et caractéristiques de tous les modèles en vente, groupés par fournisseur.',
      cta: 'Voir la liste des modèles',
    },
    {
      title: 'Classement',
      description: 'Classement d’utilisation des modèles du jour et évolutions de parts.',
      cta: 'Voir le classement du jour',
    },
  ],
  bentoVendorsAria: 'Fournisseurs intégrés',
  bentoControlAria: 'Dimensions de contrôle',
  bentoControlChips: ['Liste IP', 'Liste de modèles', 'Quota', 'Expiration'],
  docsTitle: 'Commencer la lecture',
  docsDescription: 'De l’intégration à la facturation, tout est documenté ici.',
  docEntries: [
    { title: 'Démarrage rapide', description: 'Inscription, recharge, clé, premier appel réussi' },
    { title: 'Modèles pris en charge', description: 'Modèles en vente et leurs paramètres model' },
    { title: 'Référence API', description: 'Appels natifs pour le chat, l’image et la vidéo' },
    { title: 'Configuration clients', description: 'Claude Code, Cursor, Codex, Cherry Studio' },
  ],
  bottomTitle: 'Placez l’accès aux LLM sous gouvernance d’entreprise',
  bottomDescription:
    'Commencez par un compte en libre-service — les mêmes capacités que nos clients sous contrat. Besoin d’un contrat, de factures ou d’un déploiement privé ? Écrivez-nous à tout moment.',
  bottomPrimary: 'Ouvrir la console',
  bottomSecondary: 'Entreprise',
  heroPoints: ['Redondance en amont, bascule automatique', 'Aucun contenu dans les journaux, clés maîtrisées', 'Contrats · déploiement privé'],
  centfoxCard: {
    web: 'Ouvrir Centfox Web',
    guide: "Guide d'intégration",
    site: 'Site Centfox',
    description:
      'Relisez du code et travaillez sur vos documents sur le bureau. Gardez votre ordinateur en ligne, appairez-le une fois, puis suivez la progression et poursuivez la conversation depuis le navigateur.',
  },
  codeAria: 'Exemple de code d’intégration',
  copyLabel: 'Copier le code',
  copiedLabel: 'Copié',
  stepsEyebrow: 'Trois étapes',
  stepsTitle: 'Du compte à votre premier appel, en trois étapes',
  stepsDescription:
    'Pas de nouveau SDK, aucune réécriture. Obtenez une clé, changez le base_url, vos appels existants continuent de fonctionner.',
  steps: [
    {
      title: 'Créer un compte',
      description: 'Inscrivez-vous sur aicentos.com et rechargez. Paiement à l’usage, solde sans expiration.',
    },
    {
      title: 'Créer une clé API',
      description: 'Générez une clé dans la console, avec quota, liste de modèles et expiration en option.',
    },
    {
      title: 'Changer le base_url',
      description: 'Pointez votre SDK ou client vers aicentos. Le reste ne change pas.',
    },
  ],
  stepsCta: 'Lire le démarrage rapide',
  clientsEyebrow: 'Écosystème',
  clientsTitle: 'Compatible avec vos outils habituels',
  clientsDescription:
    'Guides illustrés pour {count} outils de code IA et clients de chat — collez votre clé et c’est parti.',
  clientsCta: 'Voir les {count} guides d’intégration',
  matrixTitle: 'Statut des modèles en direct',
  matrixHint: 'Chaque carré est un modèle surveillé — survolez pour le détail',
  matrixLegend: ['Normal', 'Lent', 'En panne'],
  matrixLoading: 'Récupération des contrôles en direct…',
  matrixUnavailable: 'Données en direct indisponibles pour le moment — voir le panneau d’état',
  matrixCta: 'Ouvrir le panneau d’état complet',
  bentoEndpointsAria: 'Protocoles d’API pris en charge',
  chainTags: ['Accès unifié', 'Gouvernance des clés', 'Observabilité', 'Bascule automatique'],
  chainTitle: 'Un chemin clair pour chaque appel',
  chainDescription:
    'Vos applications ne parlent qu’à un seul point d’entrée. Accès, journaux et limites de coût restent dans la passerelle ; les modèles en amont changent à la demande.',
  chainNodes: [
    { title: 'Vos applications', description: 'SDK, clients et workflows d’agents — les appels ne changent pas' },
    { title: 'Passerelle aicentos', description: 'Un Base URL unique, compatible avec les trois grands protocoles d’API' },
    { title: 'Gouvernance et observabilité', description: 'Contrôle fin des clés, détail d’usage et journaux d’audit consultables' },
    { title: 'Modèles en amont', description: 'Redondance multi-canaux, bascule automatique par canal' },
  ],
  enterpriseEyebrow: 'Entreprise',
  enterpriseTitle: 'Ce qui préoccupe l’entreprise se vérifie soi-même',
  enterpriseDescription:
    'Fiabilité, prix, entité contractante et périmètre des données : chacun avec notre méthode et un point de contrôle vérifiable.',
  enterpriseHeaders: ['La question', 'Notre méthode', 'À vérifier'],
  enterpriseRows: [
    { concern: 'Est-ce fiable ?', answer: 'Redondance en amont, bascule automatique par canal', proof: 'Supervision des statuts' },
    { concern: 'Est-ce trop cher ?', answer: 'Multiplicateurs affichés face aux prix officiels, sans marge cachée', proof: 'Prix officiels' },
    { concern: 'Allez-vous disparaître ?', answer: 'Entité société : contrat, virement et facturation', proof: 'Contrats et facturation' },
    { concern: 'Les données peuvent-elles rester chez nous ?', answer: 'Déploiement privé : détail et journaux d’audit dans votre base', proof: 'Déploiement privé' },
  ],
  enterpriseCta: 'Découvrir l’offre entreprise',
  stabilityEyebrow: 'Fiabilité',
  stabilityTitle: 'Un pool de comptes officiels, avec bascule automatique',
  stabilityDescription:
    'L’amont est un pool de comptes officiels construit par la plateforme, connecté directement aux API des éditeurs. Chaque modèle repose sur plusieurs comptes : en cas d’échec, la requête est rejouée sur le compte suivant — rien à configurer de votre côté.',
  stabilityItems: [
    { title: 'Bascule automatique', description: 'Quand un compte renvoie une erreur, la requête est rejouée sur le compte suivant du même modèle.' },
    { title: 'Priorités et pondérations', description: 'Les comptes stables et à faible latence passent en premier, avec répartition pondérée.' },
    { title: 'Isolation et reprise', description: 'Les comptes qui échouent en continu sont désactivés, puis réactivés une fois rétablis.' },
    { title: 'Reprises inter-groupes', description: 'Le groupe auto peut rejouer la requête entre groupes pour limiter encore les points de défaillance uniques.' },
  ],
  stabilityNote: 'La grille de statut affiche de vrais contrôles de santé, issus de la même source que la page de statut.',
  stabilityCta: 'Comment fonctionne la redondance en amont',
  securityEyebrow: 'Sécurité',
  securityTitle: 'Un périmètre de données minimal, le contrôle reste chez vous',
  securityDescription:
    'Chiffré sur le lien de transmission ; les journaux ne gardent que des métadonnées, jamais le corps des requêtes ni des réponses. Chaque clé a ses propres limites, et qui a fait quoi, quand, reste consigné.',
  securityItems: [
    { title: 'HTTPS partout', description: 'La console et l’API imposent TLS. Aucun point d’entrée en clair.' },
    { title: 'Aucun contenu dans les journaux', description: 'Les journaux d’usage gardent les métadonnées telles que modèle, tokens et latence — jamais le corps des requêtes ou des réponses.' },
    { title: 'Clés API à périmètre limité', description: 'Quota, liste de modèles, liste IP et expiration ; révocables et réémises à tout moment.' },
    { title: 'Piste d’audit séparée', description: 'Événements de connexion, de sécurité, d’opération et de token, conservés indépendamment des journaux d’usage.' },
    { title: 'Sécurité du compte', description: 'Authentification à deux facteurs avec codes de secours ; les sessions se terminent quand le mot de passe ou les rôles changent.' },
    { title: 'Déploiement privé', description: 'Faites tourner la passerelle et les journaux d’audit dans votre propre environnement.' },
  ],
  securityNote:
    'Pour être précis : aicentos est une passerelle de relais. Les requêtes doivent être restaurées en clair en amont, ce n’est donc pas du chiffrement de bout en bout.',
  securityCta: 'Lire la sécurité et la conformité des données',
};

const ru: HomeCopy = {
  metaTitle: 'Корпоративный шлюз API для LLM',
  metaDescription:
    'aicentos — платформа агрегации AI API для разработчиков и компаний. Один API-ключ для OpenAI, Anthropic, Google, xAI и других — резервные маршруты с автопереключением, публичная доступность в реальном времени, договоры и приватный деплой.',
  badgeStats: 'Корпоративный уровень · {models} моделей в продаже · {vendors} крупных провайдеров',
  heroTitleTop: 'Корпоративный шлюз',
  heroTitleGradient: 'API для LLM',
  heroDescription:
    'aicentos — платформа агрегации AI API для разработчиков и компаний. Один API-ключ для вызова OpenAI, Anthropic, Google, xAI и других; резервные маршруты, автопереключение и доступность, публикуемая в реальном времени.',
  ctaPrimary: 'Начать',
  ctaSecondary: 'Читать документацию',
  inspectionBadge: 'Проверки выполняются',
  metricsSrTitle: 'Данные платформы',
  metricsLabels: ['Моделей в продаже', 'Провайдеров', 'Доступность 24 ч', 'Средняя задержка'],
  docsEyebrow: 'Документация',
  panels: [
    {
      title: 'Панель статусов',
      description:
        'Проверки здоровья каждой модели в реальном времени: доступность, задержка и PING эндпоинтов.',
      cta: 'Открыть панель статусов',
    },
    {
      title: 'Список моделей',
      description: 'Цены и характеристики всех моделей, сгруппированы по провайдерам.',
      cta: 'Смотреть список моделей',
    },
    {
      title: 'Рейтинг',
      description: 'Рейтинг использования моделей за день и изменения долей.',
      cta: 'Смотреть рейтинг за сегодня',
    },
  ],
  bentoVendorsAria: 'Подключённые провайдеры',
  bentoControlAria: 'Параметры контроля',
  bentoControlChips: ['IP-список', 'Список моделей', 'Лимит квоты', 'Срок действия'],
  docsTitle: 'Начните читать документацию',
  docsDescription: 'От подключения до биллинга — все детали здесь.',
  docEntries: [
    { title: 'Быстрый старт', description: 'Регистрация, пополнение, ключ, первый запрос' },
    { title: 'Поддерживаемые модели', description: 'Модели в продаже и их параметр model' },
    { title: 'Справочник API', description: 'Нативные вызовы для чата, изображений и видео' },
    { title: 'Настройка клиентов', description: 'Claude Code, Cursor, Codex, Cherry Studio' },
  ],
  bottomTitle: 'Возьмите доступ к LLM под корпоративное управление',
  bottomDescription:
    'Начните с самостоятельной регистрации — возможности те же, что у клиентов по договору. Нужны договор, счета или приватный деплой? Напишите нам в любое время.',
  bottomPrimary: 'Открыть консоль',
  bottomSecondary: 'Для бизнеса',
  heroPoints: ['Резервные маршруты, автопереключение', 'Без текста запросов в журналах, контроль ключей', 'Договоры · приватный деплой'],
  centfoxCard: {
    web: 'Открыть Centfox Web',
    guide: 'Руководство',
    site: 'Сайт Centfox',
    description:
      'Проверяйте код и работайте с документами на рабочем столе. Держите компьютер онлайн, выполните сопряжение один раз — и следите за прогрессом и продолжайте диалог из браузера.',
  },
  codeAria: 'Пример кода интеграции',
  copyLabel: 'Скопировать код',
  copiedLabel: 'Скопировано',
  stepsEyebrow: 'Три шага',
  stepsTitle: 'От регистрации до первого ответа — три шага',
  stepsDescription:
    'Без нового SDK и правок кода. Получите ключ, замените base_url — существующие вызовы продолжат работать.',
  steps: [
    {
      title: 'Создайте аккаунт',
      description: 'Зарегистрируйтесь на aicentos.com и пополните баланс. Оплата по факту, баланс не сгорает.',
    },
    {
      title: 'Создайте API-ключ',
      description: 'Сгенерируйте ключ в консоли — при необходимости с квотой, списком моделей и сроком действия.',
    },
    {
      title: 'Замените base_url',
      description: 'Направьте SDK или клиент на aicentos. Всё остальное остаётся прежним.',
    },
  ],
  stepsCta: 'Читать быстрый старт',
  clientsEyebrow: 'Экосистема',
  clientsTitle: 'Работает с вашими привычными инструментами',
  clientsDescription:
    'Пошаговые руководства для {count} AI-инструментов и чат-клиентов — вставьте ключ и пользуйтесь.',
  clientsCta: 'Все {count} руководств по настройке',
  matrixTitle: 'Статус моделей в реальном времени',
  matrixHint: 'Каждый квадрат — отслеживаемая модель, наведите для деталей',
  matrixLegend: ['Норма', 'Задержка', 'Сбой'],
  matrixLoading: 'Загружаем данные проверок…',
  matrixUnavailable: 'Живые данные сейчас недоступны — откройте панель статусов',
  matrixCta: 'Открыть полную панель статусов',
  bentoEndpointsAria: 'Поддерживаемые протоколы API',
  chainTags: ['Единый доступ', 'Управление ключами', 'Наблюдаемость', 'Автоотказоустойчивость'],
  chainTitle: 'Понятный путь каждого вызова',
  chainDescription:
    'Ваши приложения обращаются к одной точке входа. Доступ, журналы и границы затрат остаются в шлюзе, а модели на стороне провайдеров меняются по необходимости.',
  chainNodes: [
    { title: 'Ваши приложения', description: 'SDK, клиенты и агентные сценарии — способ вызова не меняется' },
    { title: 'Шлюз aicentos', description: 'Единый Base URL, совместимый с тремя основными протоколами API' },
    { title: 'Управление и наблюдаемость', description: 'Многопараметрический контроль ключей, детализация и журналы аудита' },
    { title: 'Модели провайдеров', description: 'Собственный пул официальных аккаунтов, прямое подключение к API провайдеров, резервирование аккаунтами' },
  ],
  enterpriseEyebrow: 'Для бизнеса',
  enterpriseTitle: 'То, что важно бизнесу, можно проверить самому',
  enterpriseDescription:
    'Стабильность, цена, юридическое лицо и границы данных — по каждому пункту есть подход и точка проверки.',
  enterpriseHeaders: ['Вопрос', 'Наш подход', 'Как проверить'],
  enterpriseRows: [
    { concern: 'Насколько это надёжно?', answer: 'Резервные маршруты, автопереключение на уровне канала', proof: 'Мониторинг статусов' },
    { concern: 'Не дорого ли?', answer: 'Множители указаны рядом с официальными ценами, скрытых наценок нет', proof: 'Сверка с ценами' },
    { concern: 'Вы не исчезнете?', answer: 'Юридическое лицо: договор, безналичный расчёт и счета', proof: 'Договоры и расчёты' },
    { concern: 'Данные останутся у нас?', answer: 'Приватный деплой: детализация и журналы аудита в вашей базе', proof: 'Приватный деплой' },
  ],
  enterpriseCta: 'Узнать о решениях для бизнеса',
  stabilityEyebrow: 'Стабильность',
  stabilityTitle: 'Собственный пул официальных аккаунтов с автопереключением',
  stabilityDescription:
    'В апстриме — собственный пул официальных аккаунтов платформы с прямым подключением к API провайдеров. Каждая модель закреплена за несколькими аккаунтами: при сбое запрос автоматически повторяется на следующем аккаунте, на вашей стороне настраивать нечего.',
  stabilityItems: [
    { title: 'Автоматическое переключение', description: 'Если аккаунт вернул ошибку, запрос повторяется на следующем аккаунте той же модели.' },
    { title: 'Приоритеты и веса', description: 'Стабильные аккаунты с низкой задержкой идут первыми, трафик делится по весам.' },
    { title: 'Изоляция и восстановление', description: 'Аккаунты с постоянными сбоями отключаются и возвращаются в работу после восстановления.' },
    { title: 'Повторы между группами', description: 'Группа auto может повторять запрос между группами, ещё сильнее снижая влияние единой точки отказа.' },
  ],
  stabilityNote: 'Сетка статусов — реальные результаты проверок, из того же источника, что и панель статусов.',
  stabilityCta: 'Как работает резервирование провайдеров',
  securityEyebrow: 'Безопасность',
  securityTitle: 'Минимум данных, контроль доступа остаётся у вас',
  securityDescription:
    'Шифрование на канале передачи; в журналах — только метаданные, без тел запросов и ответов. У каждого ключа свои лимиты, и кто, что и когда сделал — всё зафиксировано.',
  securityItems: [
    { title: 'HTTPS везде', description: 'Консоль и API требуют шифрования TLS. Открытых точек входа нет.' },
    { title: 'Без текста запросов в журналах', description: 'Журналы использования хранят метаданные — модель, токены, задержку — и никогда тела запросов и ответов.' },
    { title: 'Ключи API с ограничениями', description: 'Квота, список моделей, список IP и срок действия; отозвать и выпустить заново можно в любой момент.' },
    { title: 'Отдельный журнал аудита', description: 'События входа, безопасности, операций и токенов хранятся отдельно от журналов использования.' },
    { title: 'Безопасность аккаунта', description: 'Двухфакторная аутентификация с резервными кодами; сессии завершаются при смене пароля или ролей.' },
    { title: 'Приватный деплой', description: 'Шлюз и журналы аудита работают в вашей среде.' },
  ],
  securityNote:
    'Если точно: aicentos — транслирующий шлюз. Запрос на стороне провайдера нужно восстановить в открытом виде, поэтому это не сквозное шифрование.',
  securityCta: 'Читать о безопасности данных и соответствии',
};

const ja: HomeCopy = {
  metaTitle: 'エンタープライズ向け LLM API ゲートウェイ',
  metaDescription:
    'aicentos は開発者と企業向けの AI API アグリゲーションプラットフォーム。API キー 1 つで OpenAI・Anthropic・Google・xAI などの主要モデルを呼び出せます。自社構築の公式アカウントプールから各社公式 API へ直接接続し、複数アカウントで冗長化・自動フェイルオーバー。稼働率のリアルタイム公開、契約・プライベートデプロイにも対応。',
  badgeStats: 'エンタープライズ · 販売中 {models} モデル · 主要 {vendors} プロバイダー',
  heroTitleTop: 'エンタープライズ向け',
  heroTitleGradient: 'LLM API ゲートウェイ',
  heroDescription:
    'aicentos は開発者と企業向けの AI API アグリゲーションプラットフォーム。API キー 1 つで OpenAI・Anthropic・Google・xAI などの主要モデルを呼び出せます。自社構築の公式アカウントプールから各社公式 API へ直接接続し、複数アカウントの冗長化、稼働率のリアルタイム公開に対応します。',
  ctaPrimary: '始める',
  ctaSecondary: 'ドキュメントを読む',
  inspectionBadge: 'ヘルスチェック実行中',
  metricsSrTitle: 'プラットフォームデータ',
  metricsLabels: ['販売中モデル', 'プロバイダー', '24時間稼働率', '平均レイテンシ'],
  docsEyebrow: 'ドキュメント',
  panels: [
    {
      title: 'ステータスパネル',
      description: '全モデルのヘルスチェックを可視化：稼働率・レイテンシ・エンドポイント PING。',
      cta: 'ステータスパネルを開く',
    },
    {
      title: 'モデル一覧',
      description: '販売中の全モデルの価格と仕様をプロバイダー別にグループ化して掲載。',
      cta: 'モデル一覧を見る',
    },
    {
      title: 'ランキング',
      description: '今日のモデル利用ランキングとシェアの推移をチェック。',
      cta: '今日のランキングを見る',
    },
  ],
  bentoVendorsAria: '対応プロバイダー',
  bentoControlAria: '制御ディメンション',
  bentoControlChips: ['IP ホワイトリスト', 'モデルホワイトリスト', 'クォータ上限', '有効期限'],
  docsTitle: 'ドキュメントを読み始める',
  docsDescription: '接続から課金まで、すべての詳細をここに掲載。',
  docEntries: [
    { title: 'クイックスタート', description: '登録・チャージ・キー取得、最初のリクエストまで' },
    { title: '対応モデル', description: '販売中モデルの一覧と model パラメータ' },
    { title: 'API リファレンス', description: 'チャット・画像・動画のネイティブ形式呼び出し' },
    { title: 'クライアント設定', description: 'Claude Code・Cursor・Codex・Cherry Studio 設定' },
  ],
  bottomTitle: 'LLM の利用を企業のガバナンス下に',
  bottomDescription:
    'まずはセルフサービスのアカウントでお試しください。契約いただくお客様と同じ機能が使えます。契約・請求書・プライベートデプロイが必要な場合は、いつでもご連絡ください。',
  bottomPrimary: 'コンソールを開く',
  bottomSecondary: 'エンタープライズ',
  heroPoints: ['自社構築の公式アカウントプールと自動フェイルオーバー', '本文をログに残さず、キーは自社で管理', '契約 · プライベートデプロイ'],
  centfoxCard: {
    web: 'Web 版を開く',
    guide: '導入ガイド',
    site: 'Centfox 公式サイト',
    description:
      'デスクトップでコードレビューやドキュメント作業。PC をオンラインに保ち、一度ペアリングすれば、ブラウザで進捗確認や会話の継続ができます。',
  },
  codeAria: '接続サンプルコード',
  copyLabel: 'コードをコピー',
  copiedLabel: 'コピーしました',
  stepsEyebrow: '3 ステップ',
  stepsTitle: '登録から最初のレスポンスまで、わずか 3 ステップ',
  stepsDescription:
    'SDK の入れ替えもコード修正も不要。キーを取得して base_url を差し替えれば、既存の呼び出しはそのまま動きます。',
  steps: [
    {
      title: 'アカウントを作成',
      description: 'aicentos.com で登録してチャージ。従量課金で、残高に有効期限はありません。',
    },
    {
      title: 'API キーを作成',
      description: 'コンソールでキーを発行。クォータ・モデル許可リスト・有効期限も必要に応じて設定できます。',
    },
    {
      title: 'base_url を差し替え',
      description: 'SDK やクライアントの base_url を aicentos に向けるだけ。ほかのコードはそのままです。',
    },
  ],
  stepsCta: 'クイックスタートを読む',
  clientsEyebrow: 'エコシステム',
  clientsTitle: '普段使うツールが、すぐに使える',
  clientsDescription:
    '{count} 種類の AI コーディングツールとチャットクライアントの設定ガイド。キーを入れればすぐ使えます。',
  clientsCta: '全 {count} 種類の設定ガイドを見る',
  matrixTitle: 'モデルのリアルタイムステータス',
  matrixHint: '各マスが監視対象モデルです。ホバーで詳細を表示',
  matrixLegend: ['正常', '遅延', '障害'],
  matrixLoading: 'リアルタイムのチェックデータを取得中…',
  matrixUnavailable: '現在リアルタイムデータを取得できません。ステータスパネルをご確認ください',
  matrixCta: 'ステータスパネルを開く',
  bentoEndpointsAria: '対応する API プロトコル',
  chainTags: ['統合アクセス', 'キー統制', '可観測性', '自動フェイルオーバー'],
  chainTitle: '呼び出し経路をひと目で',
  chainDescription:
    'アプリ側が接続するのは 1 つの入口だけ。権限・記録・コストの境界はゲートウェイに残り、上流モデルは必要に応じて切り替わります。',
  chainNodes: [
    { title: 'あなたのアプリ', description: 'SDK・クライアント・エージェントの流れを変えずに呼び出し' },
    { title: 'aicentos ゲートウェイ', description: 'Base URL を 1 つに統合、主要 3 つの API プロトコルに対応' },
    { title: '統制と可観測性', description: 'キーの多面的な制御、利用明細と監査ログを確認可能' },
    { title: '上流モデル', description: '自社構築の公式アカウントプール、公式 API へ直接接続、複数アカウントで冗長化' },
  ],
  enterpriseEyebrow: 'エンタープライズ',
  enterpriseTitle: '企業が気になる点は、自分で確認できる',
  enterpriseDescription:
    '安定性・価格・契約主体・データ境界のすべてに、私たちの対応と検証できる入口を用意しています。',
  enterpriseHeaders: ['気になる点', '私たちの対応', '確認方法'],
  enterpriseRows: [
    { concern: '安定している？', answer: '自社構築の公式アカウントプール、複数アカウントで冗長化・自動フェイルオーバー', proof: 'ステータス監視' },
    { concern: '割高ではない？', answer: '倍率を公式価格と並べて公開、隠れた上乗せなし', proof: '公式価格との比較' },
    { concern: '途中で消えない？', answer: '法人として契約・銀行振込・請求書発行に対応', proof: '契約と法人決済' },
    { concern: 'データを外に出さない？', answer: 'プライベートデプロイで明細と監査ログを自社 DB に保持', proof: 'プライベートデプロイ' },
  ],
  enterpriseCta: 'エンタープライズ向けサービスを見る',
  stabilityEyebrow: '安定性',
  stabilityTitle: '自社構築の公式アカウントプール、複数アカウントで自動フェイルオーバー',
  stabilityDescription:
    '上流はプラットフォームが自社構築した公式アカウントプールで、すべて各社の公式 API へ直接接続しています。同じモデルを複数のアカウントで支え、1 つが失敗すると次のアカウントへ自動的に再試行されます。お客様の設定は不要です。',
  stabilityItems: [
    { title: '自動フェイルオーバー', description: 'あるアカウントがエラーを返すと、リクエストは同じモデルの次のアカウントへ自動的に再試行されます。' },
    { title: '優先度と重み', description: '安定していて低遅延なアカウントを優先し、重みに応じてトラフィックを分散します。' },
    { title: '自動隔離と復旧', description: '障害が続くアカウントは自動的に無効化され、回復後に自動で復帰します。' },
    { title: 'グループ間リトライ', description: 'auto グループはグループをまたいで再試行でき、単一障害点の影響をさらに抑えます。' },
  ],
  stabilityNote: 'ステータスグリッドは実際のヘルスチェック結果で、ステータスパネルと同じデータソースです。',
  stabilityCta: '上流の冗長化の仕組みを見る',
  securityEyebrow: 'セキュリティ',
  securityTitle: '扱うデータは最小限に、権限はお客様の手元に',
  securityDescription:
    '伝送路は暗号化し、ログにはメタデータのみを記録して本文は保存しません。キーごとに制限を設け、誰がいつ何をしたかを記録します。',
  securityItems: [
    { title: '全サイト HTTPS', description: 'コンソールと API は TLS 暗号化通信を必須とし、平文の入口は提供しません。' },
    { title: '本文をログに残さない', description: '利用ログにはモデル・token 数・レイテンシなどのメタデータのみを記録し、リクエスト/レスポンスの本文は保存しません。' },
    { title: 'キーの多面的な制御', description: 'クォータ上限・モデル許可リスト・IP 許可リスト・有効期限を設定でき、いつでも失効・再発行できます。' },
    { title: '独立した監査ログ', description: 'サインイン・セキュリティ・操作・トークンの 4 種類のイベントを、利用ログとは別に保持します。' },
    { title: 'アカウントのセキュリティ', description: '二要素認証とバックアップコードに対応。パスワード変更や権限変更の後、ログイン中のセッションは即座に失効します。' },
    { title: 'プライベートデプロイ', description: 'ゲートウェイをお客様の環境に配置し、利用明細と監査ログはお客様のデータベースに保存されます。' },
  ],
  securityNote: '正確にお伝えします：aicentos は転送型ゲートウェイであり、リクエストは上流で平文に戻す必要があるため、エンドツーエンド暗号化ではありません。',
  securityCta: 'データセキュリティとコンプライアンスを読む',
};

const vi: HomeCopy = {
  metaTitle: 'Cổng API LLM cấp doanh nghiệp',
  metaDescription:
    'aicentos là nền tảng tổng hợp AI API cho lập trình viên và doanh nghiệp. Một API Key gọi OpenAI, Anthropic, Google, xAI và nhiều hơn nữa — nhiều tuyến dự phòng với chuyển đổi tự động, tỷ lệ khả dụng công khai theo thời gian thực, hỗ trợ hợp đồng và triển khai riêng.',
  badgeStats: 'Cấp doanh nghiệp · {models} mô hình đang bán · {vendors} nhà cung cấp lớn',
  heroTitleTop: 'Cấp doanh nghiệp',
  heroTitleGradient: 'cổng API LLM',
  heroDescription:
    'aicentos là nền tảng tổng hợp AI API cho lập trình viên và doanh nghiệp. Một API Key gọi OpenAI, Anthropic, Google, xAI và nhiều hơn nữa; nhiều tuyến dự phòng, chuyển đổi tự động và tỷ lệ khả dụng công khai theo thời gian thực.',
  ctaPrimary: 'Bắt đầu',
  ctaSecondary: 'Đọc tài liệu',
  inspectionBadge: 'Đang kiểm tra trực tiếp',
  metricsSrTitle: 'Dữ liệu nền tảng',
  metricsLabels: ['Mô hình đang bán', 'Nhà cung cấp', 'Khả dụng 24h', 'Độ trễ trung bình'],
  docsEyebrow: 'Tài liệu',
  panels: [
    {
      title: 'Bảng trạng thái',
      description:
        'Kiểm tra sức khoẻ từng mô hình theo thời gian thực: khả dụng, độ trễ và PING endpoint.',
      cta: 'Mở bảng trạng thái',
    },
    {
      title: 'Danh sách mô hình',
      description: 'Giá và thông số của mọi mô hình đang bán, nhóm theo nhà cung cấp.',
      cta: 'Xem danh sách mô hình',
    },
    {
      title: 'Bảng xếp hạng',
      description: 'Xếp hạng sử dụng mô hình hôm nay và biến động thị phần.',
      cta: 'Xem bảng xếp hạng hôm nay',
    },
  ],
  bentoVendorsAria: 'Nhà cung cấp đã tích hợp',
  bentoControlAria: 'Chiều kiểm soát',
  bentoControlChips: ['Danh sách IP', 'Danh sách mô hình', 'Giới hạn hạn mức', 'Thời hạn'],
  docsTitle: 'Bắt đầu đọc tài liệu',
  docsDescription: 'Từ tích hợp đến thanh toán, mọi chi tiết đều ở đây.',
  docEntries: [
    { title: 'Quickstart', description: 'Đăng ký, nạp tiền, lấy key, chạy request đầu tiên' },
    { title: 'Mô hình hỗ trợ', description: 'Danh sách mô hình đang bán và tham số model' },
    { title: 'Tài liệu API', description: 'Gọi định dạng gốc cho chat, ảnh và video' },
    { title: 'Thiết lập client', description: 'Cấu hình Claude Code, Cursor, Codex, Cherry Studio' },
  ],
  bottomTitle: 'Đưa việc dùng LLM vào quản trị doanh nghiệp',
  bottomDescription:
    'Bắt đầu bằng tài khoản tự phục vụ — năng lực giống hệt khách hàng có hợp đồng. Cần hợp đồng, hóa đơn hay triển khai riêng? Liên hệ với chúng tôi bất cứ lúc nào.',
  bottomPrimary: 'Mở console',
  bottomSecondary: 'Doanh nghiệp',
  heroPoints: ['Bể tài khoản chính thức tự xây dựng, tự động chuyển đổi', 'Không lưu nội dung vào log, kiểm soát key', 'Hợp đồng · triển khai riêng'],
  centfoxCard: {
    web: 'Mở Centfox Web',
    guide: 'Hướng dẫn tích hợp',
    site: 'Trang Centfox',
    description:
      'Xem lại mã và xử lý tài liệu trên máy tính. Giữ máy trực tuyến, ghép nối một lần, rồi xem tiến độ và tiếp tục cuộc trò chuyện ngay trong trình duyệt.',
  },
  codeAria: 'Mã ví dụ tích hợp',
  copyLabel: 'Sao chép mã',
  copiedLabel: 'Đã sao chép',
  stepsEyebrow: 'Ba bước',
  stepsTitle: 'Từ đăng ký đến response đầu tiên, chỉ ba bước',
  stepsDescription:
    'Không đổi SDK, không sửa code. Lấy key, thay base_url, các lệnh gọi hiện tại vẫn chạy như cũ.',
  steps: [
    {
      title: 'Tạo tài khoản',
      description: 'Đăng ký tại aicentos.com và nạp tiền. Trả theo mức dùng, số dư không hết hạn.',
    },
    {
      title: 'Tạo API Key',
      description: 'Tạo key trong console, có thể đặt hạn mức, danh sách mô hình và thời hạn theo nhu cầu.',
    },
    {
      title: 'Thay Base URL',
      description: 'Trỏ SDK hoặc client của bạn sang aicentos. Phần code còn lại giữ nguyên.',
    },
  ],
  stepsCta: 'Đọc quickstart',
  clientsEyebrow: 'Hệ sinh thái',
  clientsTitle: 'Dùng được ngay với công cụ bạn đang dùng',
  clientsDescription:
    'Hướng dẫn từng bước cho {count} công cụ lập trình AI và client chat — dán key vào là dùng được.',
  clientsCta: 'Xem toàn bộ {count} hướng dẫn tích hợp',
  matrixTitle: 'Trạng thái mô hình trực tiếp',
  matrixHint: 'Mỗi ô là một mô hình đang giám sát — di chuột để xem chi tiết',
  matrixLegend: ['Bình thường', 'Chậm', 'Lỗi'],
  matrixLoading: 'Đang lấy dữ liệu kiểm tra trực tiếp…',
  matrixUnavailable: 'Tạm thời không lấy được dữ liệu trực tiếp — xem bảng trạng thái',
  matrixCta: 'Mở bảng trạng thái đầy đủ',
  bentoEndpointsAria: 'Giao thức API được hỗ trợ',
  chainTags: ['Truy cập thống nhất', 'Quản trị key', 'Khả năng quan sát', 'Tự động chuyển đổi dự phòng'],
  chainTitle: 'Một luồng gọi rõ ràng',
  chainDescription:
    'Ứng dụng của bạn chỉ kết nối một đầu vào. Quyền, bản ghi và giới hạn chi phí nằm ở gateway, mô hình thượng nguồn chuyển đổi theo nhu cầu.',
  chainNodes: [
    { title: 'Ứng dụng của bạn', description: 'SDK, client và luồng agent — cách gọi giữ nguyên' },
    { title: 'Gateway aicentos', description: 'Một Base URL duy nhất, tương thích ba giao thức API chính' },
    { title: 'Quản trị và quan sát', description: 'Kiểm soát key đa chiều, chi tiết mức dùng và nhật ký kiểm toán' },
    { title: 'Mô hình thượng nguồn', description: 'Bể tài khoản chính thức tự xây dựng, kết nối trực tiếp API chính thức, nhiều tài khoản dự phòng' },
  ],
  enterpriseEyebrow: 'Doanh nghiệp',
  enterpriseTitle: 'Điều doanh nghiệp quan tâm, đều tự kiểm chứng được',
  enterpriseDescription:
    'Độ ổn định, giá, chủ thể hợp đồng và ranh giới dữ liệu — mỗi mục đều có cách làm và điểm kiểm tra cụ thể.',
  enterpriseHeaders: ['Điều quan tâm', 'Cách chúng tôi làm', 'Tự kiểm chứng'],
  enterpriseRows: [
    { concern: 'Có ổn định không?', answer: 'Bể tài khoản chính thức tự xây dựng, nhiều tài khoản dự phòng, tự chuyển đổi', proof: 'Giám sát trạng thái' },
    { concern: 'Có đắt không?', answer: 'Hệ số quy đổi niêm yết cạnh giá gốc, không phụ phí ẩn', proof: 'Đối chiếu giá gốc' },
    { concern: 'Có biến mất giữa đường?', answer: 'Chủ thể công ty: ký hợp đồng, chuyển khoản và xuất hóa đơn', proof: 'Hợp đồng và thanh toán' },
    { concern: 'Dữ liệu có ở lại nội bộ?', answer: 'Triển khai riêng, chi tiết và nhật ký kiểm toán nằm trong database của bạn', proof: 'Triển khai riêng' },
  ],
  enterpriseCta: 'Tìm hiểu dịch vụ doanh nghiệp',
  stabilityEyebrow: 'Độ ổn định',
  stabilityTitle: 'Bể tài khoản chính thức tự xây dựng, tự động chuyển đổi giữa các tài khoản',
  stabilityDescription:
    'Thượng nguồn là bể tài khoản chính thức do nền tảng tự xây dựng, tất cả kết nối trực tiếp tới API chính thức của các hãng. Mỗi mô hình gắn với nhiều tài khoản; khi một tài khoản lỗi, request tự động thử lại ở tài khoản kế tiếp — bạn không cần cấu hình gì.',
  stabilityItems: [
    { title: 'Tự động chuyển đổi', description: 'Khi một tài khoản trả lỗi, request được thử lại ở tài khoản kế tiếp của cùng mô hình.' },
    { title: 'Ưu tiên và trọng số', description: 'Tài khoản ổn định, độ trễ thấp được ưu tiên và chia tải theo trọng số.' },
    { title: 'Cách ly và phục hồi', description: 'Tài khoản lỗi liên tục sẽ bị tạm tắt, rồi tự động đưa lại vào hệ thống khi đã ổn.' },
    { title: 'Thử lại giữa các nhóm', description: 'Nhóm auto có thể thử lại giữa các nhóm, tiếp tục giảm ảnh hưởng của điểm lỗi đơn lẻ.' },
  ],
  stabilityNote: 'Lưới trạng thái là kết quả kiểm tra thực tế, cùng nguồn với bảng trạng thái.',
  stabilityCta: 'Tìm hiểu cơ chế dự phòng thượng nguồn',
  securityEyebrow: 'Bảo mật',
  securityTitle: 'Phạm vi dữ liệu tối thiểu, quyền kiểm soát ở trong tay bạn',
  securityDescription:
    'Mã hóa trên đường truyền; log chỉ giữ siêu dữ liệu, không lưu nội dung request hay response. Mỗi key có giới hạn riêng, và ai đã làm gì, lúc nào đều được ghi lại.',
  securityItems: [
    { title: 'HTTPS toàn hệ thống', description: 'Console và API bắt buộc mã hóa TLS. Không có đầu vào dạng văn bản thuần.' },
    { title: 'Không lưu nội dung vào log', description: 'Log sử dụng chỉ giữ siêu dữ liệu như mô hình, token và độ trễ — không bao giờ lưu nội dung request hay response.' },
    { title: 'Kiểm soát key đa chiều', description: 'Hạn mức, danh sách mô hình, danh sách IP và thời hạn; có thể thu hồi và cấp lại bất cứ lúc nào.' },
    { title: 'Nhật ký kiểm toán riêng', description: 'Bốn loại sự kiện đăng nhập, bảo mật, thao tác và token, được lưu tách khỏi log sử dụng.' },
    { title: 'Bảo mật tài khoản', description: 'Xác thực hai yếu tố cùng mã dự phòng; phiên đăng nhập mất hiệu lực ngay khi đổi mật khẩu hoặc quyền.' },
    { title: 'Triển khai riêng', description: 'Chạy gateway và nhật ký kiểm toán trong môi trường của bạn.' },
  ],
  securityNote: 'Nói cho chính xác: aicentos là gateway chuyển tiếp, request cần được khôi phục về dạng gốc ở thượng nguồn, nên đây không phải mã hóa đầu cuối.',
  securityCta: 'Đọc về bảo mật và tuân thủ dữ liệu',
};

const OVERRIDES: Partial<Record<Locale, HomeCopy>> = {
  en,
  fr,
  ru,
  ja,
  vi,
  'zh-TW': zhTw,
};

/** 首页文案：缺键回退中文 */
export function homeCopy(lang: Locale): HomeCopy {
  return { ...zh, ...OVERRIDES[lang] };
}

/** 替换 {name} 占位符 */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in vars ? String(vars[key]) : whole,
  );
}
