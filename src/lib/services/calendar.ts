import { addDays, toUtcDate } from '@/lib/utils/date';
import { prisma } from '@/lib/db/prisma';

const MOCK_USER_ID = 'demo-user';

export async function getUpcomingDividendCalendar(days = 90) {
  const start = toUtcDate(new Date());
  const end = addDays(start, days);

  const holdings = await prisma.userHolding.findMany({ where: { userId: MOCK_USER_ID } });
  const tickers = holdings.map((h) => h.ticker);
  const mapQty = new Map(holdings.map((h) => [h.ticker, Number(h.quantity)]));

  const events = await prisma.dividendEvent.findMany({
    where: {
      ticker: { in: tickers },
      payDate: { gte: start, lte: end }
    },
    orderBy: { payDate: 'asc' }
  });

  const projected = events.map((event) => ({
    ...event,
    grossCash: Number(event.amount) * (mapQty.get(event.ticker) ?? 0)
  }));

  const monthlyTotals = projected.reduce<Record<string, number>>((acc, item) => {
    const key = item.payDate?.toISOString().slice(0, 7) ?? 'unknown';
    acc[key] = (acc[key] ?? 0) + item.grossCash;
    return acc;
  }, {});

  return { projected, monthlyTotals };
}
