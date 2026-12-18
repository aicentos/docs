import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { AppI18nProvider } from '@/components/app-i18n-provider';
import { homeMetadata, HomePage } from '@/components/home-page';

export const generateMetadata = () => homeMetadata('zh-TW');

export default function Page() {
  return (
    <AppI18nProvider lang="zh-TW">
      <HomeLayout {...baseOptions()}>
        <HomePage lang="zh-TW" />
      </HomeLayout>
    </AppI18nProvider>
  );
}
