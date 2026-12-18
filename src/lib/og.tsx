import type { ReactElement } from 'react';
import { source } from './source';
import { HTML_LANG, type Locale } from './i18n';
import { appName } from './shared';
import { createBuildMemo } from './build-memo';

/**
 * 文档页分享图的渲染层：卡片排版 + 各语言字体。
 *
 * 两个静态导出下的硬约束：
 * 1. takumi **从不读取系统字体**，内置的 Geist 只覆盖拉丁字形。不显式注册
 *    字体时，中文标题会整体渲染成方框（U+FFFD 风格的豆腐块）——这正是本文件
 *    存在的原因。中文/日文按语言加载 Noto Sans 对应子集。
 * 2. 字体只在构建期下载一次：静态导出把每张图都渲染成文件，运行时没有第二次
 *    机会。`createBuildMemo` 让 7 种语言共用的字体下载在单个 worker 内复用。
 */

/** 界面配色与站点主题保持一致（深色底 + 品红强调） */
const COLORS = {
  background: 'linear-gradient(140deg, #09090b 0%, #160f22 100%)',
  title: '#fafafa',
  description: 'rgba(240,240,240,0.72)',
  accent: '#f0a6f5',
  accentBorder: 'rgba(240,150,245,0.38)',
} as const;

/**
 * 各语言的内容字体。中文与日文各自需要一份 CJK 子集，越语需要带声调符号的
 * 拉丁扩展；其余（en/fr/ru）用 Noto Sans 即可覆盖。回退链末尾统一挂 Noto Sans，
 * 保证拉丁字母与数字不会落回只含 Geist 的默认字体。
 */
const FONT_FAMILY: Record<Locale, string> = {
  zh: 'Noto Sans SC',
  'zh-TW': 'Noto Sans SC',
  ja: 'Noto Sans JP',
  en: 'Noto Sans',
  fr: 'Noto Sans',
  ru: 'Noto Sans',
  vi: 'Noto Sans',
};

/**
 * 标题与描述的字号档位。
 *
 * takumi 没有自动缩字号的 `text-fit` 等价物，模板里的固定 82px 遇到「Claude Code
 * 接入 API 教程（Windows/Mac/手机 Termux）」这种长标题会溢出卡片边界并压到描述
 * 段落。按显示宽度分档后，短标题仍然醒目，长标题自动降级。
 */
const TITLE_SIZE = [
  { max: 14, size: 82 },
  { max: 24, size: 64 },
  { max: 36, size: 52 },
] as const;
const TITLE_MIN_SIZE = 44;

/** 描述最多两行，超出截断；避免长 description 顶掉页脚 */
const DESCRIPTION_MAX = 76;

const memoFonts = createBuildMemo<Awaited<ReturnType<typeof loadFonts>>>();

/**
 * `googleFonts` 需要网络：构建机（CI/本地）没有外网时返回空数组，
 * 渲染退化为内置 Geist（拉丁可读、CJK 变方框），但不让整次构建失败——
 * 单张分享图缺字远好于文档站整体发布不出来。
 */
async function loadFonts(family: string) {
  try {
    const { googleFonts } = await import('takumi-js/helpers');
    // 只用两档字重：标题 700、描述 400，减少下载与注册的子集数量
    return await googleFonts([
      { name: family, weight: [700, 400] },
      // 拉丁字母 / 数字 / 标点始终由 Noto Sans 兜底，CJK 字体缺字时也不会断行
      { name: 'Noto Sans', weight: [700, 400] },
    ]);
  } catch (error) {
    console.warn(
      `[og] 加载分享图字体失败（${family}），本次构建的分享图将缺少字形：`,
      error instanceof Error ? error.message : error,
    );
    return [];
  }
}

/** 同一语言的所有页面共用一次字体下载 */
export function getOgFonts(locale: Locale) {
  const family = FONT_FAMILY[locale];
  return memoFonts(family, () => loadFonts(family), true);
}

/**
 * 按显示宽度估算自适应字号。
 *
 * 拉丁字符按半宽计（0.55 个汉字），CJK 与全角标点按 1 计；这比按字符数估算
 * 更接近实际排版宽度——「Claude Code」只占约 6 个汉字的宽度。
 */
function displayWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    width += /[⺀-鿿가-힯豈-﫿＀-￯]/.test(char) ? 1 : 0.55;
  }
  return width;
}

function titleSizeFor(title: string): number {
  const width = displayWidth(title);
  for (const tier of TITLE_SIZE) {
    if (width <= tier.max) return tier.size;
  }
  return TITLE_MIN_SIZE;
}

/** 按显示宽度截断，超出部分用省略号收尾（中文不加空格） */
function truncate(text: string, max: number): string {
  if (displayWidth(text) <= max) return text;
  let width = 0;
  let result = '';
  for (const char of text) {
    width += /[⺀-鿿가-힯豈-﫿＀-￯]/.test(char) ? 1 : 0.55;
    if (width > max - 1) break;
    result += char;
  }
  return `${result.trimEnd()}…`;
}

/**
 * 分类名取自该语言 `meta.json` 的 folder title，即侧边栏上用户看到的目录名
 * （如「客户端接入」/「Client Integrations」/「API エンドポイント」），
 * 天然多语言，无需在代码里维护第二套翻译。
 *
 * 顶层页（introduction 等）不属于任何目录，返回 undefined，卡片退回单行标题。
 */
export function getSectionTitle(slugs: readonly string[], locale: Locale): string | undefined {
  const head = slugs[0];
  if (!head) return undefined;

  const tree = source.getPageTree(locale);
  for (const node of tree.children) {
    // 目录节点的 url 形如 /clients，用首段 slug 匹配
    if (node.type !== 'folder') continue;
    const match = node.$ref?.folder.split('/').pop();
    if (match !== head) continue;
    return typeof node.name === 'string' ? node.name : undefined;
  }
  return undefined;
}

export type OgCardProps = {
  /** 页面语言，决定字体与 lang 属性 */
  locale: Locale;
  /** 卡片主标题：已叠加 SEO 意图词的最终标题 */
  title: string;
  description?: string;
  /** 分类名，缺省不渲染分类胶囊 */
  section?: string;
};

/**
 * 分享图卡片。
 *
 * 用内联 style 而非 Tailwind：takumi 的 `tw` 需要额外注入样式表，而这里只有
 * 十来个属性，内联更直观，也不依赖构建期的 Tailwind 扫描。
 */
export function OgCard({ locale, title, description, section }: OgCardProps): ReactElement {
  const titleSize = titleSizeFor(title);
  const desc = description ? truncate(description, DESCRIPTION_MAX) : undefined;

  return (
    <div
      // takumi 用 BCP-47 决定断行规则（CJK 可在任意汉字间断行）
      lang={HTML_LANG[locale]}
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        padding: '64px 72px',
        backgroundImage: COLORS.background,
        color: COLORS.title,
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
        {section ? (
          <div
            style={{
              display: 'flex',
              fontSize: '28px',
              color: COLORS.accent,
              border: `2px solid ${COLORS.accentBorder}`,
              borderRadius: '9999px',
              padding: '6px 26px',
            }}
          >
            {section}
          </div>
        ) : null}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: `${titleSize}px`, fontWeight: 700, lineHeight: 1.16 }}>
          {title}
        </div>
        {desc ? (
          <div
            style={{
              display: 'flex',
              fontSize: '32px',
              fontWeight: 400,
              color: COLORS.description,
              marginTop: '24px',
              lineHeight: 1.4,
            }}
          >
            {desc}
          </div>
        ) : null}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: COLORS.accent }}>
        <div
          style={{
            width: '14px',
            height: '14px',
            borderRadius: '9999px',
            backgroundColor: COLORS.accent,
          }}
        />
        <div style={{ fontSize: '32px', fontWeight: 600 }}>{appName}</div>
      </div>
    </div>
  );
}
