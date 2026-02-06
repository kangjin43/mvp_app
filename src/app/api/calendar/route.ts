import { NextResponse } from 'next/server';
import { getUpcomingDividendCalendar } from '@/lib/services/calendar';

export async function GET() {
  const data = await getUpcomingDividendCalendar(90);
  return NextResponse.json(data);
}
