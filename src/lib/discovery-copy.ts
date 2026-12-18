import type { Locale } from './i18n';

type DiscoveryCopy = {
  intro: string;
  fullIntro: string;
  sourceLabel: string;
  index: string;
  full: string;
  sitemap: string;
  status: string;
  topics: Record<'api' | 'clients' | 'enterprise' | 'billing' | 'other', string>;
};

/** 机器可读资源的说明文案；页面正文仍取自对应语言的真实翻译。 */
const COPY: Record<Locale, DiscoveryCopy> = {
  zh: {
    intro: '以下目录指向中文文档的 Markdown 副本，可按需逐篇读取。其他语言目录见 Optional。模型状态与价格可能变化，请以实时页面为准。',
    fullIntro: '本文汇总中文文档，每篇附原页面地址。',
    sourceLabel: '来源', index: '文档目录', full: '完整文档', sitemap: '全站地图', status: '模型实时状态',
    topics: { api: 'API 参考', clients: '客户端接入', enterprise: '企业能力', billing: '计费与模型', other: '入门与专题' },
  },
  en: {
    intro: 'This index links to Markdown copies of documents available in English. Read individual pages as needed. Other language indexes are listed under Optional. Model status and pricing may change; consult the live pages.',
    fullIntro: 'This file combines documents available in English, with a source URL for each page.',
    sourceLabel: 'Source', index: 'Documentation index', full: 'Full documentation', sitemap: 'Site-wide sitemap', status: 'Live model status',
    topics: { api: 'API reference', clients: 'Client setup', enterprise: 'Enterprise', billing: 'Billing and models', other: 'Getting started and guides' },
  },
  fr: {
    intro: 'Cet index renvoie aux versions Markdown des documents disponibles en français. Consultez les pages selon vos besoins. Les index des autres langues figurent dans Optional. Les états et tarifs des modèles peuvent évoluer ; consultez les pages en ligne.',
    fullIntro: 'Ce fichier rassemble les documents disponibles en français, avec une URL source pour chaque page.',
    sourceLabel: 'Source', index: 'Index de la documentation', full: 'Documentation complète', sitemap: 'Plan de tout le site', status: 'État des modèles en direct',
    topics: { api: 'Référence API', clients: 'Configuration des clients', enterprise: 'Entreprise', billing: 'Facturation et modèles', other: 'Démarrage et guides' },
  },
  ru: {
    intro: 'Индекс содержит ссылки на Markdown-версии документов, доступных на русском языке. Читайте нужные страницы отдельно. Индексы других языков находятся в разделе Optional. Статус и цены моделей могут меняться; сверяйтесь с актуальными страницами.',
    fullIntro: 'Этот файл объединяет документы на русском языке со ссылкой на источник каждой страницы.',
    sourceLabel: 'Источник', index: 'Индекс документации', full: 'Полная документация', sitemap: 'Карта всего сайта', status: 'Текущий статус моделей',
    topics: { api: 'Справочник API', clients: 'Настройка клиентов', enterprise: 'Для бизнеса', billing: 'Тарифы и модели', other: 'Начало работы и руководства' },
  },
  ja: {
    intro: 'この目次は日本語で提供されているドキュメントの Markdown 版にリンクしています。必要なページを個別に参照してください。他の言語の目次は Optional にあります。モデルの状態や料金は変わるため、最新のページを確認してください。',
    fullIntro: '日本語で提供されているドキュメントをまとめています。各ページに出典 URL を記載しています。',
    sourceLabel: '出典', index: 'ドキュメント目次', full: 'ドキュメント全文', sitemap: 'サイト全体のサイトマップ', status: 'モデルの稼働状況',
    topics: { api: 'API リファレンス', clients: 'クライアント設定', enterprise: '法人向け', billing: '料金とモデル', other: 'はじめに・ガイド' },
  },
  vi: {
    intro: 'Mục lục liên kết đến bản Markdown của các tài liệu có tiếng Việt. Bạn có thể đọc từng trang khi cần. Mục lục ngôn ngữ khác nằm trong Optional. Trạng thái và giá mô hình có thể thay đổi; hãy xem trang trực tiếp.',
    fullIntro: 'Tệp này tổng hợp các tài liệu có tiếng Việt, kèm URL nguồn của từng trang.',
    sourceLabel: 'Nguồn', index: 'Mục lục tài liệu', full: 'Toàn bộ tài liệu', sitemap: 'Sơ đồ toàn bộ trang web', status: 'Trạng thái mô hình trực tiếp',
    topics: { api: 'Tham chiếu API', clients: 'Thiết lập ứng dụng', enterprise: 'Doanh nghiệp', billing: 'Thanh toán và mô hình', other: 'Bắt đầu và hướng dẫn' },
  },
  'zh-TW': {
    intro: '以下目錄指向已提供繁體中文翻譯的 Markdown 文件，可按需逐篇閱讀。其他語言目錄見 Optional。模型狀態與價格可能變動，請以即時頁面為準。',
    fullIntro: '本文彙整已提供繁體中文翻譯的文件，每篇附原頁面網址。',
    sourceLabel: '來源', index: '文件目錄', full: '完整文件', sitemap: '全站地圖', status: '模型即時狀態',
    topics: { api: 'API 參考', clients: '用戶端接入', enterprise: '企業能力', billing: '計費與模型', other: '入門與專題' },
  },
};

export function discoveryCopy(lang: Locale): DiscoveryCopy {
  return COPY[lang];
}
