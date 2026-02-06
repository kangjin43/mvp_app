import { AlphaVantageProvider } from './alpha-vantage-provider';
import type { DataProvider } from './interface';
import { MockDataProvider } from './mock-provider';

export function createDataProvider(): DataProvider {
  return process.env.DATA_PROVIDER === 'alpha_vantage' ? new AlphaVantageProvider() : new MockDataProvider();
}
