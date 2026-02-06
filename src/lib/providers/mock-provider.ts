import type { DataProvider } from './interface';

export class MockDataProvider implements DataProvider {
  readonly source = 'mock' as const;

  async fetchDividends(ticker: string) {
    const base = new Date(Date.UTC(2025, 0, 15));
    return Array.from({ length: 8 }).map((_, idx) => {
      const ex = new Date(base);
      ex.setUTCMonth(ex.getUTCMonth() + idx * 3);
      const pay = new Date(ex);
      pay.setUTCDate(pay.getUTCDate() + 30);
      return {
        ticker,
        declaredDate: ex,
        exDate: ex,
        recordDate: ex,
        payDate: pay,
        amount: 0.24,
        type: 'regular' as const
      };
    });
  }

  async fetchDailyPrices(ticker: string) {
    return [{ ticker, date: new Date(), close: 100 + Math.random() * 10 }];
  }

  async fetchSecurity(ticker: string) {
    return { ticker, name: `${ticker} Mock Inc.`, assetType: 'Stock', sector: 'Technology' };
  }
}
