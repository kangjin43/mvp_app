import { addDays, daysBetween, median, toUtcDate } from '@/lib/utils/date';
import type { DividendEventInput, DividendStats, Frequency } from './types';

const DAY_DRIFT_THRESHOLD = 20;

function classifyFrequencyByMedianDays(medianDays: number | null): Frequency {
  if (medianDays === null) {
    return 'unknown';
  }
  if (medianDays <= 45) return 'monthly';
  if (medianDays <= 120) return 'quarterly';
  if (medianDays <= 240) return 'semiannual';
  return 'annual';
}

function paymentsPerYear(freq: Frequency): number {
  return ({ monthly: 12, quarterly: 4, semiannual: 2, annual: 1, unknown: 0 })[freq];
}

function seasonalityAdjustedPrediction(lastPay: Date, predicted: Date, frequency: Frequency): Date {
  if (frequency !== 'quarterly') {
    return predicted;
  }
  const adjusted = new Date(lastPay);
  adjusted.setUTCMonth(adjusted.getUTCMonth() + 3);
  return adjusted;
}

export function inferDividendStats(events: DividendEventInput[], latestClose: number, now = new Date()): DividendStats {
  const utcNow = toUtcDate(now);
  const regularWithPay = events
    .filter((e) => e.type === 'regular' && e.payDate)
    .sort((a, b) => toUtcDate(a.payDate!).getTime() - toUtcDate(b.payDate!).getTime());

  const recent8 = regularWithPay.slice(-8);
  const payIntervals = recent8.slice(1).map((e, i) => daysBetween(recent8[i].payDate!, e.payDate!));
  const medianPayIntervalDays = median(payIntervals);
  const frequency = classifyFrequencyByMedianDays(medianPayIntervalDays);

  const exPayLags = recent8
    .filter((e) => e.exDate && e.payDate)
    .map((e) => daysBetween(e.exDate!, e.payDate!));
  const medianExToPayLagDays = median(exPayLags);

  const oneYearAgo = addDays(utcNow, -365);
  const ttmDividend = regularWithPay
    .filter((e) => toUtcDate(e.payDate!) >= oneYearAgo && toUtcDate(e.payDate!) <= utcNow)
    .reduce((sum, e) => sum + e.amount, 0);

  const lastRegular = recent8.at(-1);
  const forwardDividendEstimate = lastRegular ? lastRegular.amount * paymentsPerYear(frequency) : 0;

  let nextExpectedPayDate: Date | null = null;
  if (lastRegular?.payDate && medianPayIntervalDays !== null) {
    const baseline = addDays(lastRegular.payDate, Math.round(medianPayIntervalDays));
    const lagAdjusted = lastRegular.exDate && medianExToPayLagDays !== null
      ? addDays(lastRegular.exDate, Math.round(medianExToPayLagDays))
      : baseline;

    const drift = Math.abs(daysBetween(baseline, lagAdjusted));
    nextExpectedPayDate = drift >= DAY_DRIFT_THRESHOLD
      ? seasonalityAdjustedPrediction(lastRegular.payDate, lagAdjusted, frequency)
      : lagAdjusted;
  }

  return {
    ttmDividend,
    forwardDividendEstimate,
    ttmYield: latestClose > 0 ? ttmDividend / latestClose : 0,
    forwardYield: latestClose > 0 ? forwardDividendEstimate / latestClose : 0,
    frequency,
    nextExpectedPayDate,
    medianPayIntervalDays,
    medianExToPayLagDays
  };
}
