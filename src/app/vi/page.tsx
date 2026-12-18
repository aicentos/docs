import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { AppI18nProvider } from '@/components/app-i18n-provider';
import { homeMetadata, HomePage } from '@/components/home-page';

export const generateMetadata = () => homeMetadata('vi');

export default function Page() {
  return (
    <AppI18nProvider lang="vi">
      <HomeLayout {...baseOptions()}>
        <HomePage lang="vi" />
      </HomeLayout>
    </AppI18nProvider>
  );
}
