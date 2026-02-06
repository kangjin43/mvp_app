import { prisma } from '@/lib/db/prisma';

const WATCHLIST_WEIGHT = 0.7;
const PAGE_VIEW_WEIGHT = 0.3;

export async function refreshPopularityMetrics() {
  const holdings = await prisma.userHolding.groupBy({
    by: ['ticker'],
    _count: { ticker: true }
  });

  await Promise.all(holdings.map(async (row) => {
    const pageViews7d = Math.floor(Math.random() * 500); // MVP placeholder telemetry
    const watchlistAdds7d = row._count.ticker;
    const score = watchlistAdds7d * WATCHLIST_WEIGHT + pageViews7d * PAGE_VIEW_WEIGHT;
    await prisma.popularityMetric.upsert({
      where: { ticker: row.ticker },
      create: { ticker: row.ticker, watchlistAdds7d, pageViews7d, score },
      update: { watchlistAdds7d, pageViews7d, score }
    });
  }));
}

export async function getTopPopularSecurities(limit = 20) {
  return prisma.popularityMetric.findMany({
    orderBy: { score: 'desc' },
    take: limit,
    include: { security: true }
  });
}
