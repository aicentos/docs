import { createLlmsFull } from '@/lib/discovery';

export const dynamic = 'force-static';
export const revalidate = false;

export function GET() {
  return createLlmsFull('zh-TW');
}
