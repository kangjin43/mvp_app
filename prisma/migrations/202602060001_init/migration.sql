-- CreateEnum
CREATE TYPE "DividendType" AS ENUM ('regular', 'special');
CREATE TYPE "DataSourceKind" AS ENUM ('mock', 'alpha_vantage');

CREATE TABLE "Security" (
  "ticker" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "assetType" TEXT NOT NULL,
  "sector" TEXT,
  "exchange" TEXT,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "UserHolding" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "ticker" TEXT NOT NULL,
  "quantity" DECIMAL(18,4) NOT NULL,
  "avgCost" DECIMAL(18,4) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "UserHolding_ticker_fkey" FOREIGN KEY ("ticker") REFERENCES "Security"("ticker") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "UserHolding_userId_ticker_key" ON "UserHolding"("userId", "ticker");
CREATE INDEX "UserHolding_userId_idx" ON "UserHolding"("userId");

CREATE TABLE "DividendEvent" (
  "id" TEXT PRIMARY KEY,
  "ticker" TEXT NOT NULL,
  "declaredDate" TIMESTAMP(3),
  "exDate" TIMESTAMP(3),
  "recordDate" TIMESTAMP(3),
  "payDate" TIMESTAMP(3),
  "amount" DECIMAL(18,6) NOT NULL,
  "type" "DividendType" NOT NULL DEFAULT 'regular',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DividendEvent_ticker_fkey" FOREIGN KEY ("ticker") REFERENCES "Security"("ticker") ON DELETE CASCADE
);
CREATE INDEX "DividendEvent_ticker_payDate_idx" ON "DividendEvent"("ticker", "payDate");

CREATE TABLE "PriceDaily" (
  "id" TEXT PRIMARY KEY,
  "ticker" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "close" DECIMAL(18,6) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PriceDaily_ticker_fkey" FOREIGN KEY ("ticker") REFERENCES "Security"("ticker") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "PriceDaily_ticker_date_key" ON "PriceDaily"("ticker", "date");

CREATE TABLE "ProviderCache" (
  "id" TEXT PRIMARY KEY,
  "ticker" TEXT NOT NULL,
  "source" "DataSourceKind" NOT NULL,
  "payloadType" TEXT NOT NULL,
  "payloadJson" JSONB NOT NULL,
  "fetchedAt" TIMESTAMP(3) NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProviderCache_ticker_fkey" FOREIGN KEY ("ticker") REFERENCES "Security"("ticker") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "ProviderCache_ticker_source_payloadType_key" ON "ProviderCache"("ticker", "source", "payloadType");

CREATE TABLE "PopularityMetric" (
  "ticker" TEXT PRIMARY KEY,
  "watchlistAdds7d" INTEGER NOT NULL DEFAULT 0,
  "pageViews7d" INTEGER NOT NULL DEFAULT 0,
  "score" DECIMAL(18,4) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PopularityMetric_ticker_fkey" FOREIGN KEY ("ticker") REFERENCES "Security"("ticker") ON DELETE CASCADE
);
