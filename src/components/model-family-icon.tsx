import { Boxes } from 'lucide-react';
import Image from 'next/image';

/** 仅映射已随站点发布的品牌资源，新增系列使用通用图标。 */
const FAMILY_ICONS: Readonly<Record<string, string>> = {
  claude: 'claude',
  openai: 'openai',
  gemini: 'gemini',
  grok: 'grok',
  deepseek: 'deepseek',
  qwen: 'qwen',
  zhipu: 'zhipu',
  moonshot: 'moonshot',
  minimax: 'minimax',
  xiaomi: 'xiaomimimo',
};

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** 仅使用资源包实际提供的彩色版，其余品牌保留原始单色标识。 */
const COLOR_ICONS = new Set(['claude', 'deepseek', 'gemini', 'qwen', 'zhipu', 'minimax']);

export function ModelFamilyIcon({ family }: { family: string }) {
  const icon = Object.hasOwn(FAMILY_ICONS, family) ? FAMILY_ICONS[family] : undefined;

  if (!icon) return <Boxes aria-hidden="true" className="size-4 shrink-0" />;

  if (COLOR_ICONS.has(icon)) {
    return (
      <Image
        src={`${basePath}/icons/models/${icon}-color.svg`}
        alt=""
        width={16}
        height={16}
        unoptimized
        className="size-4 shrink-0 rounded-[3px] bg-white object-contain"
      />
    );
  }

  const mask = `url("${basePath}/icons/models/${icon}.svg") center / contain no-repeat`;

  return (
    <span
      aria-hidden="true"
      className="inline-block size-4 shrink-0 bg-current"
      style={{ mask, WebkitMask: mask }}
    />
  );
}
