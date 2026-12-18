import type { Locale } from './i18n';

/** 页脚文案。zh 为基底，缺键回退中文。 */
export type FooterCopy = {
  brandSuffix: string;
  tagline: string;
  githubAria: string;
  rssAria: string;
  chineseOnly: string;
  columns: [string, string, string];
  labels: {
    dashboard: string;
    keys: string;
    wallet: string;
    pricing: string;
    status: string;
    quickstart: string;
    clients: string;
    api: string;
    models: string;
    billingPricing: string;
    errors: string;
    support: string;
    apiExplorer: string;
    about: string;
    faq: string;
  };
  licensePrefix: string;
  licenseSuffix: string;
  enterpriseColumn: string;
  enterpriseLinks: Array<{ label: string; href: string }>;
  securityColumn: string;
  securityLinks: Array<{ label: string; href: string }>;
};

const zh: FooterCopy = {
  brandSuffix: '文档',
  tagline: '一个 API Key 统一调用全球顶级大模型，兼容 OpenAI、Anthropic、Gemini 等主流协议。',
  githubAria: 'GitHub 仓库',
  rssAria: 'RSS 订阅',
  chineseOnly: '内容仅提供简体中文',
  columns: ['产品', '文档', '开发者'],
  labels: {
    dashboard: '控制台',
    keys: 'API 密钥',
    wallet: '钱包充值',
    pricing: '模型定价',
    status: '服务状态',
    quickstart: '快速开始',
    clients: '客户端接入',
    api: '接口文档',
    models: '支持的模型',
    billingPricing: '计费说明',
    errors: '错误处理',
    support: '联系支持',
    apiExplorer: '在线 API 调试',
    about: '关于我们',
    faq: '常见问题',
  },
  licensePrefix: '本站文档采用',
  licenseSuffix: '许可协议',
  enterpriseColumn: '企业级',
  enterpriseLinks: [
    { label: '企业级服务总览', href: '/enterprise' },
    { label: '服务模式与能力边界', href: '/enterprise/overview' },
    { label: '合作与开通流程', href: '/enterprise/onboarding' },
    { label: '团队协作与权限', href: '/enterprise/organization' },
    { label: '用量查询与对账', href: '/enterprise/usage-audit' },
  ],
  securityColumn: '安全性',
  securityLinks: [
    { label: '数据安全与合规', href: '/enterprise/security-compliance' },
    { label: '接入与集成', href: '/enterprise/integration' },
    { label: '服务状态监控', href: '/status' },
  ],
};

const OVERRIDES: Partial<Record<Locale, FooterCopy>> = {
  en: {
    brandSuffix: 'Docs',
    tagline:
      'One API Key for top LLMs worldwide, compatible with OpenAI, Anthropic, Gemini and more.',
    githubAria: 'GitHub repository',
    rssAria: 'RSS feed',
    chineseOnly: 'Content available in Simplified Chinese only',
    columns: ['Product', 'Docs', 'Developers'],
    labels: {
      dashboard: 'Console',
      keys: 'API keys',
      wallet: 'Top up',
      pricing: 'Model pricing',
      status: 'Service status',
      quickstart: 'Quickstart',
      clients: 'Client setup',
      api: 'API reference',
      models: 'Supported models',
      billingPricing: 'Billing',
      errors: 'Error handling',
      support: 'Contact support',
      apiExplorer: 'Online API explorer',
      about: 'About',
      faq: 'FAQ',
    },
    licensePrefix: 'Docs licensed under',
    licenseSuffix: '',
    enterpriseColumn: 'Enterprise',
    enterpriseLinks: [
      { label: 'Enterprise overview', href: '/enterprise' },
      { label: 'Corporate services', href: '/enterprise/overview' },
      { label: 'Onboarding process', href: '/enterprise/onboarding' },
      { label: 'Team & permissions', href: '/enterprise/organization' },
      { label: 'Usage & reconciliation', href: '/enterprise/usage-audit' },
    ],
    securityColumn: 'Security',
    securityLinks: [
      { label: 'Data security & compliance', href: '/enterprise/security-compliance' },
      { label: 'Integration', href: '/enterprise/integration' },
      { label: 'Service status', href: '/status' },
    ],
  },
  'zh-TW': {
    brandSuffix: '文件',
    tagline: '一組 API Key 統一調用全球頂級大模型，相容 OpenAI、Anthropic、Gemini 等主流協議。',
    githubAria: 'GitHub 儲存庫',
    rssAria: 'RSS 訂閱',
    chineseOnly: '內容僅提供簡體中文',
    columns: ['產品', '文件', '開發者'],
    labels: {
      dashboard: '控制台',
      keys: 'API 金鑰',
      wallet: '錢包儲值',
      pricing: '模型定價',
      status: '服務狀態',
      quickstart: '快速開始',
      clients: '用戶端接入',
      api: '介面文件',
      models: '支援的模型',
      billingPricing: '計費說明',
      errors: '錯誤處理',
      support: '聯絡支援',
      apiExplorer: '線上 API 測試',
      about: '關於我們',
      faq: '常見問題',
    },
    licensePrefix: '本站文件採用',
    licenseSuffix: '授權協議',
    enterpriseColumn: '企業級',
    enterpriseLinks: [
      { label: '企業級服務總覽', href: '/enterprise' },
      { label: '服務模式與能力邊界', href: '/enterprise/overview' },
      { label: '合作與開通流程', href: '/enterprise/onboarding' },
      { label: '團隊協作與權限', href: '/enterprise/organization' },
      { label: '用量查詢與對帳', href: '/enterprise/usage-audit' },
    ],
    securityColumn: '安全性',
    securityLinks: [
      { label: '資料安全與合規', href: '/enterprise/security-compliance' },
      { label: '接入與整合', href: '/enterprise/integration' },
      { label: '服務狀態監控', href: '/status' },
    ],
  },
  fr: {
    brandSuffix: 'Docs',
    tagline:
      'Une clé API pour les meilleurs LLM mondiaux, compatible OpenAI, Anthropic, Gemini et plus.',
    githubAria: 'Dépôt GitHub',
    rssAria: 'Flux RSS',
    chineseOnly: 'Contenu disponible uniquement en chinois simplifié',
    columns: ['Produit', 'Docs', 'Développeurs'],
    labels: {
      dashboard: 'Console',
      keys: 'Clés API',
      wallet: 'Recharge',
      pricing: 'Tarifs des modèles',
      status: 'État du service',
      quickstart: 'Démarrage rapide',
      clients: 'Configuration clients',
      api: 'Référence API',
      models: 'Modèles pris en charge',
      billingPricing: 'Facturation',
      errors: 'Gestion des erreurs',
      support: 'Contacter l’assistance',
      apiExplorer: 'Tester l’API en ligne',
      about: 'À propos',
      faq: 'FAQ',
    },
    licensePrefix: 'Documentation sous licence',
    licenseSuffix: '',
    enterpriseColumn: 'Entreprise',
    enterpriseLinks: [
      { label: 'Vue d’ensemble entreprise', href: '/enterprise' },
      { label: 'Services aux entreprises', href: '/enterprise/overview' },
      { label: 'Processus d’onboarding', href: '/enterprise/onboarding' },
      { label: 'Équipe & permissions', href: '/enterprise/organization' },
      { label: 'Usage & réconciliation', href: '/enterprise/usage-audit' },
    ],
    securityColumn: 'Sécurité',
    securityLinks: [
      { label: 'Sécurité des données & conformité', href: '/enterprise/security-compliance' },
      { label: 'Intégration', href: '/enterprise/integration' },
      { label: 'État du service', href: '/status' },
    ],
  },
  ru: {
    brandSuffix: 'Док',
    tagline: 'Один API-ключ к лучшим LLM мира, совместим с OpenAI, Anthropic, Gemini и другими.',
    githubAria: 'Репозиторий GitHub',
    rssAria: 'RSS-лента',
    chineseOnly: 'Материалы доступны только на упрощённом китайском',
    columns: ['Продукт', 'Документация', 'Разработчикам'],
    labels: {
      dashboard: 'Консоль',
      keys: 'API-ключи',
      wallet: 'Пополнить',
      pricing: 'Цены на модели',
      status: 'Статус сервиса',
      quickstart: 'Быстрый старт',
      clients: 'Настройка клиентов',
      api: 'Справочник API',
      models: 'Поддерживаемые модели',
      billingPricing: 'Тарифы',
      errors: 'Обработка ошибок',
      support: 'Связаться с поддержкой',
      apiExplorer: 'Тестирование API онлайн',
      about: 'О нас',
      faq: 'Вопросы и ответы',
    },
    licensePrefix: 'Документация под лицензией',
    licenseSuffix: '',
    enterpriseColumn: 'Для бизнеса',
    enterpriseLinks: [
      { label: 'Обзор для бизнеса', href: '/enterprise' },
      { label: 'Корпоративные услуги', href: '/enterprise/overview' },
      { label: 'Процесс подключения', href: '/enterprise/onboarding' },
      { label: 'Команда и права', href: '/enterprise/organization' },
      { label: 'Использование и сверка', href: '/enterprise/usage-audit' },
    ],
    securityColumn: 'Безопасность',
    securityLinks: [
      { label: 'Безопасность данных и соответствие', href: '/enterprise/security-compliance' },
      { label: 'Интеграция', href: '/enterprise/integration' },
      { label: 'Статус сервиса', href: '/status' },
    ],
  },
  ja: {
    brandSuffix: 'ドキュメント',
    tagline:
      'API キー 1 つで世界のトップ LLM を統一呼び出し。OpenAI・Anthropic・Gemini などの主要プロトコルに対応。',
    githubAria: 'GitHub リポジトリ',
    rssAria: 'RSS フィード',
    chineseOnly: 'コンテンツは簡体字中国語のみです',
    columns: ['プロダクト', 'ドキュメント', '開発者'],
    labels: {
      dashboard: 'コンソール',
      keys: 'API キー',
      wallet: 'チャージ',
      pricing: 'モデル料金',
      status: 'サービスステータス',
      quickstart: 'クイックスタート',
      clients: 'クライアント設定',
      api: 'API リファレンス',
      models: '対応モデル',
      billingPricing: '課金',
      errors: 'エラー処理',
      support: 'サポートに連絡',
      apiExplorer: 'オンライン API テスト',
      about: '私たちについて',
      faq: 'よくある質問',
    },
    licensePrefix: '本サイトのドキュメントは',
    licenseSuffix: 'で提供されています',
    enterpriseColumn: '法人向け',
    enterpriseLinks: [
      { label: '法人向けサービス概要', href: '/enterprise' },
      { label: '法人サービスの説明', href: '/enterprise/overview' },
      { label: '導入プロセス', href: '/enterprise/onboarding' },
      { label: 'チームと権限', href: '/enterprise/organization' },
      { label: '利用状況と照合', href: '/enterprise/usage-audit' },
    ],
    securityColumn: 'セキュリティ',
    securityLinks: [
      { label: 'データセキュリティとコンプライアンス', href: '/enterprise/security-compliance' },
      { label: '連携と統合', href: '/enterprise/integration' },
      { label: 'サービス状態監視', href: '/status' },
    ],
  },
  vi: {
    brandSuffix: 'Tài liệu',
    tagline:
      'Một API Key gọi thống nhất các LLM hàng đầu thế giới, tương thích OpenAI, Anthropic, Gemini…',
    githubAria: 'Kho GitHub',
    rssAria: 'Bản tin RSS',
    chineseOnly: 'Nội dung chỉ có bằng tiếng Trung giản thể',
    columns: ['Sản phẩm', 'Tài liệu', 'Lập trình viên'],
    labels: {
      dashboard: 'Bảng điều khiển',
      keys: 'API Key',
      wallet: 'Nạp tiền',
      pricing: 'Giá mô hình',
      status: 'Trạng thái dịch vụ',
      quickstart: 'Quickstart',
      clients: 'Thiết lập client',
      api: 'Tài liệu API',
      models: 'Mô hình hỗ trợ',
      billingPricing: 'Thanh toán',
      errors: 'Xử lý lỗi',
      support: 'Liên hệ hỗ trợ',
      apiExplorer: 'Thử nghiệm API trực tuyến',
      about: 'Giới thiệu',
      faq: 'Câu hỏi thường gặp',
    },
    licensePrefix: 'Tài liệu được cấp phép theo',
    licenseSuffix: '',
    enterpriseColumn: 'Doanh nghiệp',
    enterpriseLinks: [
      { label: 'Tổng quan doanh nghiệp', href: '/enterprise' },
      { label: 'Dịch vụ doanh nghiệp', href: '/enterprise/overview' },
      { label: 'Quy trình hợp tác', href: '/enterprise/onboarding' },
      { label: 'Nhóm & phân quyền', href: '/enterprise/organization' },
      { label: 'Sử dụng & đối soát', href: '/enterprise/usage-audit' },
    ],
    securityColumn: 'Bảo mật',
    securityLinks: [
      { label: 'An toàn dữ liệu & tuân thủ', href: '/enterprise/security-compliance' },
      { label: 'Tích hợp', href: '/enterprise/integration' },
      { label: 'Giám sát trạng thái', href: '/status' },
    ],
  },
};

/** 页脚文案：缺键回退中文 */
export function footerCopy(lang: Locale): FooterCopy {
  return { ...zh, ...OVERRIDES[lang] };
}
