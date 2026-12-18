import type { Locale } from './i18n';

/**
 * 客户端教程页的 SEO 标题。
 *
 * `<title>` 由 `docPageMetadata()` 拼成 `{frontmatter title} | aicentos`，而
 * frontmatter 的 title 同时是侧边栏条目与页面 H1，改成带意图词的长串会把
 * 导航和正文标题一起拖长。因此意图词只在这一层叠加：metadata 里用组合后的
 * 标题，页面本体保持原样。
 *
 * 每个客户端的平台/接入方式来自其正文用例（安装步骤、配置文件路径），不按
 * 模板逐一对齐：正文只写了某一种方式的，标题就只声明那一种，避免标题承诺
 * 正文不支持的内容。
 */

/** 组标题用的接入方式标签，按语言逐个翻译，避免在代码里硬编码单语言文案 */
type DetailKey =
  | 'win-mac-linux'
  | 'win-mac-linux-phone'
  | 'win-mac'
  | 'cli'
  | 'ide'
  | 'desktop'
  | 'web'
  | 'vs-code'
  | 'jetbrains'
  | 'env-config'
  | 'config-file'
  | 'custom-provider'
  | 'openai-compatible';

type ClientKind = 'cli' | 'ide' | 'desktop' | 'web' | 'unsupported';

const KIND_DETAILS: ReadonlySet<ClientKind> = new Set<ClientKind>(['cli', 'ide', 'desktop', 'web']);

/**
 * 条目只有两类信息：
 * - `detail`：正文明确写了平台或配置方式的，用它当括号里的说明；
 * - `kind`：正文没逐一列平台时，只声明产品形态（IDE / 桌面 / 网页）。
 * 两者都缺省按"命令行工具 + OpenAI 兼容接口"处理——客户端页绝大多数是这个形态。
 */
type ClientSeoEntry = { kind?: ClientKind; detail?: DetailKey };

const CLIENTS: Record<string, ClientSeoEntry> = {
  // ── 官方 CLI ──
  'claude-code': { detail: 'win-mac-linux-phone' },
  codex: { kind: 'cli', detail: 'custom-provider' },
  'codex-cli': { kind: 'cli', detail: 'config-file' },
  'codex-plus': { detail: 'win-mac' },
  'gemini-cli': { detail: 'win-mac-linux' },
  'antigravity-cli': { detail: 'win-mac-linux' },
  'grok-cli': { detail: 'win-mac-linux' },
  'grok-build': { kind: 'cli', detail: 'config-file' },

  // ── 编码代理（终端形态为主）──
  amp: { detail: 'win-mac-linux' },
  opencode: { detail: 'win-mac-linux' },
  opencodereview: { kind: 'cli' },
  openclaw: { detail: 'win-mac-linux' },
  'command-code': { kind: 'cli', detail: 'config-file' },
  crush: { kind: 'cli', detail: 'custom-provider' },
  droid: { kind: 'cli', detail: 'config-file' },
  goose: { kind: 'cli', detail: 'custom-provider' },
  fx: { kind: 'cli', detail: 'config-file' },
  'craft-agent': { kind: 'cli', detail: 'custom-provider' },
  freebuff: { kind: 'unsupported' },
  'gajae-code': { kind: 'cli', detail: 'config-file' },
  kimchi: { kind: 'cli', detail: 'config-file' },
  'oh-my-pi': { kind: 'cli', detail: 'config-file' },
  paseo: { kind: 'cli' },
  'prime-agent': { kind: 'cli' },
  senpi: { kind: 'cli', detail: 'custom-provider' },
  codebuff: { kind: 'cli' },
  'hermes-agent': { kind: 'cli', detail: 'env-config' },
  // 开源的 agent 记忆服务：自托管 + CLI，本身不是聊天客户端
  hindsight: { kind: 'web', detail: 'env-config' },
  jcode: { kind: 'cli', detail: 'config-file' },
  mux: { kind: 'cli', detail: 'custom-provider' },
  orca: { kind: 'cli', detail: 'custom-provider' },
  pi: { kind: 'cli', detail: 'custom-provider' },
  reasonix: { detail: 'win-mac-linux' },
  qwen: { kind: 'cli', detail: 'config-file' },
  kimi: { kind: 'cli', detail: 'config-file' },
  'minimax-code': { kind: 'cli', detail: 'custom-provider' },
  'mimo-code': { kind: 'cli', detail: 'config-file' },
  dsh: { detail: 'win-mac' },

  // ── IDE 与编辑器 ──
  cursor: { kind: 'ide' },
  windsurf: { kind: 'ide' },
  cline: { kind: 'ide' },
  'roo-code': { kind: 'ide' },
  'kilo-code': { kind: 'ide' },
  kilo: { kind: 'ide' },
  'kilo-cli': { kind: 'cli' },
  trae: { kind: 'ide' },
  copilot: { detail: 'vs-code' },
  // 正文写明只有 Junie CLI 支持自定义端点，IDE 插件不行
  junie: { kind: 'cli', detail: 'config-file' },
  'zed-agent': { kind: 'ide' },
  codebuddy: { kind: 'ide' },
  kiro: { kind: 'unsupported' },
  'augment-code': { kind: 'unsupported' },
  antigravity: { kind: 'unsupported' },

  // ── 桌面客户端 ──
  chatbox: { kind: 'desktop' },
  'cherry-studio': { kind: 'desktop' },
  'lm-studio': { kind: 'unsupported' },
  unsloth: { kind: 'unsupported' },
  'devin-desktop': { detail: 'win-mac-linux' },
  'devin-cli': { kind: 'cli' },
  warp: { kind: 'desktop' },
  'workbuddy': { kind: 'desktop' },
  zcode: { kind: 'desktop' },
  'cc-switch': { detail: 'win-mac-linux' },

  // ── 网页版 / 自托管 ──
  'chatbot-ui': { kind: 'web' },
  nextchat: { kind: 'web' },
  lobechat: { kind: 'web' },
  sillytavern: { kind: 'web' },
  tavernai: { kind: 'web' },
  nativetavern: { kind: 'web' },
};

/** 各语言的标题骨架。`{name}` 为客户端名，`{detail}` 为接入方式。 */
const TITLES: Record<Locale, { guide: string; unsupported: string }> = {
  zh: {
    guide: '{name} 接入 API 教程（{detail}）',
    unsupported: '{name} 能接入第三方 API 吗？限制说明与替代方案',
  },
  en: {
    guide: '{name} API Setup Guide ({detail})',
    unsupported: 'Can {name} Use a Custom API? Limits and Workarounds',
  },
  fr: {
    guide: 'Connecter {name} à une API : guide ({detail})',
    unsupported: '{name} peut-il utiliser une API personnalisée ? Limites et solutions',
  },
  ru: {
    guide: 'Подключение {name} к API: руководство ({detail})',
    unsupported: 'Можно ли подключить {name} к своему API? Ограничения и альтернативы',
  },
  ja: {
    guide: '{name} の API 接続ガイド（{detail}）',
    unsupported: '{name} は独自 API に接続できる？制限と代替案',
  },
  vi: {
    guide: 'Hướng dẫn kết nối {name} với API ({detail})',
    unsupported: '{name} có dùng được API tùy chỉnh không? Giới hạn và cách thay thế',
  },
  'zh-TW': {
    guide: '{name} 接入 API 教學（{detail}）',
    unsupported: '{name} 能接入第三方 API 嗎？限制說明與替代方案',
  },
};

/** 接入方式标签的多语言文案 */
const DETAILS: Record<Locale, Record<DetailKey, string>> = {
  zh: {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / 手机',
    'win-mac': 'Windows / Mac',
    cli: '命令行',
    ide: 'IDE 配置',
    desktop: '桌面客户端',
    web: '网页版 / 自托管',
    'vs-code': 'VS Code 扩展',
    jetbrains: 'JetBrains 插件',
    'env-config': '环境变量配置',
    'config-file': '配置文件配置',
    'custom-provider': '自定义 OpenAI 兼容端点',
    'openai-compatible': 'OpenAI 兼容接口',
  },
  en: {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / Mobile',
    'win-mac': 'Windows / Mac',
    cli: 'CLI',
    ide: 'IDE setup',
    desktop: 'desktop app',
    web: 'web / self-hosted',
    'vs-code': 'VS Code extension',
    jetbrains: 'JetBrains plugin',
    'env-config': 'environment variables',
    'config-file': 'config file',
    'custom-provider': 'custom OpenAI-compatible endpoint',
    'openai-compatible': 'OpenAI-compatible API',
  },
  fr: {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / mobile',
    'win-mac': 'Windows / Mac',
    cli: 'ligne de commande',
    ide: 'configuration IDE',
    desktop: 'application de bureau',
    web: 'web / auto-hébergé',
    'vs-code': 'extension VS Code',
    jetbrains: 'plugin JetBrains',
    'env-config': 'variables d’environnement',
    'config-file': 'fichier de configuration',
    'custom-provider': 'point de terminaison OpenAI compatible personnalisé',
    'openai-compatible': 'API compatible OpenAI',
  },
  ru: {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / телефон',
    'win-mac': 'Windows / Mac',
    cli: 'командная строка',
    ide: 'настройка IDE',
    desktop: 'настольный клиент',
    web: 'веб-версия / self-hosted',
    'vs-code': 'расширение VS Code',
    jetbrains: 'плагин JetBrains',
    'env-config': 'переменные окружения',
    'config-file': 'файл конфигурации',
    'custom-provider': 'свой OpenAI-совместимый endpoint',
    'openai-compatible': 'OpenAI-совместимый API',
  },
  ja: {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / スマホ',
    'win-mac': 'Windows / Mac',
    cli: 'コマンドライン',
    ide: 'IDE 設定',
    desktop: 'デスクトップアプリ',
    web: 'Web / セルフホスト',
    'vs-code': 'VS Code 拡張',
    jetbrains: 'JetBrains プラグイン',
    'env-config': '環境変数',
    'config-file': '設定ファイル',
    'custom-provider': '独自の OpenAI 互換エンドポイント',
    'openai-compatible': 'OpenAI 互換 API',
  },
  vi: {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / điện thoại',
    'win-mac': 'Windows / Mac',
    cli: 'dòng lệnh',
    ide: 'cấu hình IDE',
    desktop: 'ứng dụng máy tính',
    web: 'bản web / tự lưu trữ',
    'vs-code': 'tiện ích VS Code',
    jetbrains: 'plugin JetBrains',
    'env-config': 'biến môi trường',
    'config-file': 'tệp cấu hình',
    'custom-provider': 'endpoint tương thích OpenAI tùy chỉnh',
    'openai-compatible': 'API tương thích OpenAI',
  },
  'zh-TW': {
    'win-mac-linux': 'Windows / Mac / Linux',
    'win-mac-linux-phone': 'Windows / Mac / Linux / 手機',
    'win-mac': 'Windows / Mac',
    cli: '命令列',
    ide: 'IDE 設定',
    desktop: '桌面用戶端',
    web: '網頁版 / 自架',
    'vs-code': 'VS Code 擴充',
    'jetbrains': 'JetBrains 外掛',
    'env-config': '環境變數',
    'config-file': '設定檔',
    'custom-provider': '自訂 OpenAI 相容端點',
    'openai-compatible': 'OpenAI 相容 API',
  },
};

const DEFAULT_DETAIL: DetailKey = 'openai-compatible';

/**
 * 取客户端教程页的组合标题；非客户端页或未登记的 slug 返回 undefined，
 * 调用方回退到 frontmatter 的原始 title。
 *
 * `lang` 必须是**内容语言**（回退页传 zh），否则回退页正文是中文、
 * 标题却变成英文。
 */
export function getClientSeoTitle(
  slugs: readonly string[],
  pageTitle: string,
  lang: Locale,
): string | undefined {
  if (slugs[0] !== 'clients' || slugs.length !== 2) return undefined;
  const entry = CLIENTS[slugs[1]];
  if (!entry) return undefined;

  const tpl = TITLES[lang];
  const kind = entry.kind ?? 'cli';
  if (kind === 'unsupported') {
    return tpl.unsupported.replace('{name}', pageTitle);
  }
  // 显式 detail 优先；否则用产品形态本身当标签（cli / ide / desktop / web）
  const detail = entry.detail ?? (KIND_DETAILS.has(kind) ? kind : DEFAULT_DETAIL);
  return tpl.guide.replace('{name}', pageTitle).replace('{detail}', DETAILS[lang][detail]);
}
