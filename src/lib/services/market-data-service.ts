import { DataSourceKind, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { createDataProvider } from '@/lib/providers/factory';

const DIVIDEND_TTL_HOURS = 24;
const PRICE_TTL_HOURS = 12;

function expiresAt(hours: number): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

async function getCachedPayload<T>(ticker: string, source: DataSourceKind, payloadType: string): Promise<T | null> {
  const row = await prisma.providerCache.findUnique({
    where: { ticker_source_payloadType: { ticker, source, payloadType } }
  });
  if (!row || row.expiresAt < new Date()) {
    return null;
  }
  return row.payloadJson as T;
}

async function upsertCache(ticker: string, source: DataSourceKind, payloadType: string, payloadJson: Prisma.JsonObject, ttlHours: number) {
  await prisma.providerCache.upsert({
    where: { ticker_source_payloadType: { ticker, source, payloadType } },
    create: { ticker, source, payloadType, payloadJson, fetchedAt: new Date(), expiresAt: expiresAt(ttlHours) },
    update: { payloadJson, fetchedAt: new Date(), expiresAt: expiresAt(ttlHours) }
  });
}

export async function syncTickerData(ticker: string) {
  const provider = createDataProvider();
  const source = provider.source;

  const security = await provider.fetchSecurity(ticker);
  await prisma.security.upsert({
    where: { ticker },
    create: security,
    update: security
  });

  const cachedDividends = await getCachedPayload<any[]>(ticker, source, 'dividends');
  const dividends = cachedDividends ?? await provider.fetchDividends(ticker);
  if (!cachedDividends) {
    await upsertCache(ticker, source, 'dividends', dividends as Prisma.JsonObject, DIVIDEND_TTL_HOURS);
  }

  const cachedPrices = await getCachedPayload<any[]>(ticker, source, 'prices_daily');
  const prices = cachedPrices ?? await provider.fetchDailyPrices(ticker);
  if (!cachedPrices) {
    await upsertCache(ticker, source, 'prices_daily', prices as Prisma.JsonObject, PRICE_TTL_HOURS);
  }

  await Promise.all(
    dividends.map((event) => prisma.dividendEvent.create({
      data: {
        ticker,
        declaredDate: event.declaredDate,
        exDate: event.exDate,
        recordDate: event.recordDate,
        payDate: event.payDate,
        amount: event.amount,
        type: event.type
      }
    }))
  );

  await Promise.all(
    prices.map((row) => prisma.priceDaily.upsert({
      where: { ticker_date: { ticker, date: row.date } },
      create: { ticker, date: row.date, close: row.close },
      update: { close: row.close }
    }))
  );
}
