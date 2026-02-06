import type { DividendEventInput, PriceDailyInput } from '@/lib/services/types';

export interface DataProvider {
  readonly source: 'mock' | 'alpha_vantage';
  fetchDividends(ticker: string): Promise<DividendEventInput[]>;
  fetchDailyPrices(ticker: string): Promise<PriceDailyInput[]>;
  fetchSecurity(ticker: string): Promise<{ ticker: string; name: string; assetType: string; sector?: string }>;
}
