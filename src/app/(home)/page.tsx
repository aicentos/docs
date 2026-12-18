import { homeMetadata, HomePage } from '@/components/home-page';

export async function generateMetadata() {
  return homeMetadata('zh');
}

export default function Page() {
  return <HomePage lang="zh" />;
}
