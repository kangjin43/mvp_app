import { NextResponse } from 'next/server';
import { refreshPopularityMetrics } from '@/lib/services/popularity';

export async function GET(request: Request) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await refreshPopularityMetrics();
  return NextResponse.json({ ok: true });
}
