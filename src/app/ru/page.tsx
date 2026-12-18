import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { AppI18nProvider } from '@/components/app-i18n-provider';
import { homeMetadata, HomePage } from '@/components/home-page';

export const generateMetadata = () => homeMetadata('ru');

export default function Page() {
  return (
    <AppI18nProvider lang="ru">
      <HomeLayout {...baseOptions()}>
        <HomePage lang="ru" />
      </HomeLayout>
    </AppI18nProvider>
  );
}
