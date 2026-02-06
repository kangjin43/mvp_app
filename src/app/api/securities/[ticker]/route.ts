import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { syncTickerData } from '@/lib/services/market-data-service';
import { inferDividendStats } from '@/lib/services/dividend-analytics';

export async function GET(_: NextRequest, { params }: { params: { ticker: string } }) {
  const ticker = params.ticker.toUpperCase();
  await syncTickerData(ticker);

  const security = await prisma.security.findUnique({
    where: { ticker },
    include: { dividendEvents: true, pricesDaily: { orderBy: { date: 'desc' }, take: 1 } }
  });

  if (!security) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const latestClose = Number(security.pricesDaily[0]?.close ?? 0);
  const stats = inferDividendStats(security.dividendEvents.map((d) => ({
    ticker: d.ticker,
    declaredDate: d.declaredDate,
    exDate: d.exDate,
    recordDate: d.recordDate,
    payDate: d.payDate,
    amount: Number(d.amount),
    type: d.type
  })), latestClose);

  return NextResponse.json({ security, stats, latestClose });
}
