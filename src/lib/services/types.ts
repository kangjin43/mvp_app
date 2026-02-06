export type DividendEventInput = {
  ticker: string;
  declaredDate: Date | null;
  exDate: Date | null;
  recordDate: Date | null;
  payDate: Date | null;
  amount: number;
  type: 'regular' | 'special';
};

export type PriceDailyInput = {
  ticker: string;
  date: Date;
  close: number;
};

export type Frequency = 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'unknown';

export type DividendStats = {
  ttmDividend: number;
  forwardDividendEstimate: number;
  ttmYield: number;
  forwardYield: number;
  frequency: Frequency;
  nextExpectedPayDate: Date | null;
  medianPayIntervalDays: number | null;
  medianExToPayLagDays: number | null;
};
