import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { AppI18nProvider } from '@/components/app-i18n-provider';
import { homeMetadata, HomePage } from '@/components/home-page';

export const generateMetadata = () => homeMetadata('en');

export default function Page() {
  return (
    <AppI18nProvider lang="en">
      <HomeLayout {...baseOptions()}>
        <HomePage lang="en" />
      </HomeLayout>
    </AppI18nProvider>
  );
}
