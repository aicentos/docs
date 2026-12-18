import Image from 'next/image';
import type { CSSProperties } from 'react';
import Link from '@/components/app-link';
import { localePath, type Locale } from '@/lib/i18n';

/** 固定轨道与错峰时间，保证服务端和浏览器输出一致。 */
const FLOW_LINES = [
  [10, -12, 19, -5],
  [27, 28, 23, -12],
  [43, -20, 21, -8],
  [61, 38, 26, -18],
  [78, -8, 22, -14],
  [93, 18, 25, -3],
] as const;

const CLIENT_ICONS = [
  { title: 'Claude Code', file: 'claude-code.jpg', slug: 'claude-code' },
  { title: 'Codex', file: 'codex.jpg', slug: 'codex' },
  { title: 'Gemini CLI', file: 'gemini-cli.png', slug: 'gemini-cli' },
  { title: 'OpenCode', file: 'opencode.png', slug: 'opencode' },
  { title: 'Cherry Studio', file: 'cherry-studio.png', slug: 'cherry-studio' },
] as const;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** 背景只作装饰，不覆盖点击区域，也不向读屏重复传达内容。 */
export function HeroFlowLines() {
  return (
    <div aria-hidden="true" className="home-flow-lines">
      {FLOW_LINES.map(([top, left, duration, delay], index) => (
        <span
          key={index}
          className="home-flow-line"
          style={{
            top: `${top}%`,
            left: `${left}%`,
            '--flow-duration': `${duration}s`,
            '--flow-delay': `${delay}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** 两组相同内容首尾相接，复制组不重复参与读屏和键盘导航。 */
export function HeroClientIcons({ lang }: { lang: Locale }) {
  return (
    <div className="home-client-icons">
      <div className="home-client-track">
        {[false, true].map((duplicate) => (
          <div
            key={String(duplicate)}
            className="home-client-group"
            data-duplicate={duplicate || undefined}
            aria-hidden={duplicate || undefined}
          >
            {CLIENT_ICONS.map((client) => (
              <Link
                key={client.slug}
                href={localePath(lang, `/clients/${client.slug}`)}
                aria-label={client.title}
                title={client.title}
                prefetch={false}
                tabIndex={duplicate ? -1 : undefined}
                className="home-client-icon"
              >
                <Image
                  src={`${basePath}/icons/clients/${client.file}`}
                  width={26}
                  height={26}
                  alt=""
                  draggable={false}
                />
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
