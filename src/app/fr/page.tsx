import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { AppI18nProvider } from '@/components/app-i18n-provider';
import { homeMetadata, HomePage } from '@/components/home-page';

export const generateMetadata = () => homeMetadata('fr');

export default function Page() {
  return (
    <AppI18nProvider lang="fr">
      <HomeLayout {...baseOptions()}>
        <HomePage lang="fr" />
      </HomeLayout>
    </AppI18nProvider>
  );
}
