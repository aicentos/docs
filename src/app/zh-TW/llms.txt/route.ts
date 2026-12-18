import { createLlmsIndex } from '@/lib/discovery';

export const dynamic = 'force-static';
export const revalidate = false;

export function GET() {
  return createLlmsIndex('zh-TW');
}
