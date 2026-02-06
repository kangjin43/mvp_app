import { describe, expect, it } from 'vitest';
import { inferDividendStats } from '@/lib/services/dividend-analytics';

function event(idx: number, everyDays: number, lagDays = 30) {
  const payDate = new Date(Date.UTC(2024, 0, 1 + idx * everyDays));
  const exDate = new Date(payDate);
  exDate.setUTCDate(exDate.getUTCDate() - lagDays);
  return {
    ticker: 'TST',
    declaredDate: exDate,
    exDate,
    recordDate: exDate,
    payDate,
    amount: 1,
    type: 'regular' as const
  };
}

describe('inferDividendStats', () => {
  it('uses recent 8 regular events and median interval for quarterly frequency', () => {
    const events = Array.from({ length: 10 }).map((_, i) => event(i, 90));
    events.push({ ...event(11, 90), type: 'special' as const, amount: 5 });
    const stats = inferDividendStats(events, 100, new Date(Date.UTC(2025, 11, 31)));
    expect(stats.frequency).toBe('quarterly');
    expect(stats.forwardDividendEstimate).toBe(4);
    expect(stats.medianPayIntervalDays).toBe(90);
  });

  it('uses median ex->pay lag and computes next expected pay date', () => {
    const events = Array.from({ length: 8 }).map((_, i) => event(i, 30, 20));
    const stats = inferDividendStats(events, 100, new Date(Date.UTC(2025, 0, 1)));
    expect(stats.frequency).toBe('monthly');
    expect(stats.medianExToPayLagDays).toBe(20);
    expect(stats.nextExpectedPayDate?.toISOString().slice(0, 10)).toBe('2024-08-28');
  });

  it('applies quarterly seasonality fallback when drift exceeds 20 days', () => {
    const events = Array.from({ length: 8 }).map((_, i) => event(i, 90, i === 7 ? 1 : 40));
    const stats = inferDividendStats(events, 100, new Date(Date.UTC(2025, 0, 1)));
    expect(stats.frequency).toBe('quarterly');
    const expected = new Date(events[7].payDate!);
    expected.setUTCMonth(expected.getUTCMonth() + 3);
    expect(stats.nextExpectedPayDate?.toISOString().slice(0, 10)).toBe(expected.toISOString().slice(0, 10));
  });
});
