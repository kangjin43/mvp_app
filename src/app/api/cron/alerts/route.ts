import { NextResponse } from 'next/server';
import { sendUpcomingDividendAlerts } from '@/lib/services/alerts';

export async function GET(request: Request) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await sendUpcomingDividendAlerts();
  return NextResponse.json({ ok: true });
}
