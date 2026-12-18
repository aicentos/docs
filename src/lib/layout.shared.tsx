import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import Image from 'next/image';
import brandLogo from '../../public/logo.png';
import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="docs-brand inline-flex items-center gap-2">
          <Image src={brandLogo} alt="" width={28} height={28} className="shrink-0 rounded-sm" />
          {appName}
        </span>
      ),
    },
    links: [
      { text: 'Centfox 官网', url: 'https://centfox.aicentos.com/', external: true },
      { text: 'Centfox Web', url: 'https://app.centfox.aicentos.com/', external: true },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
