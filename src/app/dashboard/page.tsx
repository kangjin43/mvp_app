import Link from 'next/link';
import { prisma } from '@/lib/db/prisma';
import { inferDividendStats } from '@/lib/services/dividend-analytics';
import { getUpcomingDividendCalendar } from '@/lib/services/calendar';

export default async function DashboardPage() {
  const holdings = await prisma.userHolding.findMany({
    include: { security: { include: { dividendEvents: true, pricesDaily: { orderBy: { date: 'desc' }, take: 1 } } } }
  });

  const calendar = await getUpcomingDividendCalendar(90);

  const rows = holdings.map((h) => {
    const latestClose = Number(h.security.pricesDaily[0]?.close ?? 0);
    const stats = inferDividendStats(h.security.dividendEvents.map((e) => ({
      ticker: e.ticker,
      declaredDate: e.declaredDate,
      exDate: e.exDate,
      recordDate: e.recordDate,
      payDate: e.payDate,
      amount: Number(e.amount),
      type: e.type
    })), latestClose);

    return { h, latestClose, stats, expectedCash: Number(h.quantity) * stats.forwardDividendEstimate };
  });

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Portfolio Dividend Dashboard</h1>
      <div className="rounded border bg-white p-4">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500"><th>Ticker</th><th>Qty</th><th>Forward Yield</th><th>Next Pay</th><th>Est. Annual Cash</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.h.id} className="border-t">
                <td><Link className="text-blue-600" href={`/securities/${r.h.ticker}`}>{r.h.ticker}</Link></td>
                <td>{Number(r.h.quantity).toFixed(2)}</td>
                <td>{(r.stats.forwardYield * 100).toFixed(2)}%</td>
                <td>{r.stats.nextExpectedPayDate?.toISOString().slice(0, 10) ?? '-'}</td>
                <td>${r.expectedCash.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Next 90 days pay events</h2>
          <ul className="space-y-1 text-sm">{calendar.projected.map((e) => <li key={e.id}>{e.ticker} · {e.payDate?.toISOString().slice(0,10)} · ${e.grossCash.toFixed(2)}</li>)}</ul>
        </div>
        <div className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Monthly totals</h2>
          <ul className="space-y-1 text-sm">{Object.entries(calendar.monthlyTotals).map(([month, total]) => <li key={month}>{month}: ${total.toFixed(2)}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
