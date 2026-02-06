import type { DataProvider } from './interface';

type FetchJson = Record<string, unknown>;

async function withRetry<T>(fn: () => Promise<T>, retries = 3, baseDelayMs = 300): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const delay = baseDelayMs * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export class AlphaVantageProvider implements DataProvider {
  readonly source = 'alpha_vantage' as const;
  private readonly apiKey = process.env.ALPHA_VANTAGE_API_KEY ?? '';

  private async call(params: URLSearchParams): Promise<FetchJson> {
    params.set('apikey', this.apiKey);
    return withRetry(async () => {
      const response = await fetch(`https://www.alphavantage.co/query?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`Alpha Vantage failed: ${response.status}`);
      }
      return response.json() as Promise<FetchJson>;
    });
  }

  async fetchDividends(ticker: string) {
    const data = await this.call(new URLSearchParams({ function: 'OVERVIEW', symbol: ticker }));
    const amount = Number(data.DividendPerShare ?? 0);
    const pay = new Date();
    pay.setUTCMonth(pay.getUTCMonth() + 3);
    return [{ ticker, declaredDate: null, exDate: null, recordDate: null, payDate: pay, amount, type: 'regular' as const }];
  }

  async fetchDailyPrices(ticker: string) {
    const data = await this.call(new URLSearchParams({ function: 'TIME_SERIES_DAILY', symbol: ticker }));
    const series = (data['Time Series (Daily)'] ?? {}) as Record<string, { '4. close': string }>;
    return Object.entries(series).slice(0, 30).map(([date, payload]) => ({
      ticker,
      date: new Date(`${date}T00:00:00.000Z`),
      close: Number(payload['4. close'])
    }));
  }

  async fetchSecurity(ticker: string) {
    const data = await this.call(new URLSearchParams({ function: 'OVERVIEW', symbol: ticker }));
    return {
      ticker,
      name: String(data.Name ?? ticker),
      assetType: String(data.AssetType ?? 'Stock'),
      sector: String(data.Sector ?? '')
    };
  }
}
