import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tickers = ['AAPL', 'MSFT', 'JNJ', 'PG', 'KO', 'PEP', 'VZ', 'T', 'SCHD', 'VYM'];

async function main() {
  for (const ticker of tickers) {
    await prisma.security.upsert({
      where: { ticker },
      create: { ticker, name: `${ticker} Corp`, assetType: ticker.includes('V') || ticker.includes('SCHD') ? 'ETF' : 'Stock', sector: 'Consumer' },
      update: {}
    });

    for (let i = 0; i < 8; i += 1) {
      const exDate = new Date(Date.UTC(2024, i * 3 % 12, 10));
      const payDate = new Date(Date.UTC(2024, i * 3 % 12, 30));
      await prisma.dividendEvent.create({
        data: { ticker, declaredDate: exDate, exDate, recordDate: exDate, payDate, amount: 0.2 + i * 0.01, type: 'regular' }
      });
    }

    for (let d = 0; d < 30; d += 1) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() - d);
      await prisma.priceDaily.upsert({
        where: { ticker_date: { ticker, date } },
        create: { ticker, date, close: 80 + Math.random() * 40 },
        update: {}
      });
    }
  }

  await prisma.userHolding.upsert({
    where: { userId_ticker: { userId: 'demo-user', ticker: 'AAPL' } },
    create: { userId: 'demo-user', ticker: 'AAPL', quantity: 20, avgCost: 150 },
    update: { quantity: 20, avgCost: 150 }
  });
}

main().finally(async () => prisma.$disconnect());
