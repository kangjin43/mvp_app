import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db/prisma';
import { inferDividendStats } from '@/lib/services/dividend-analytics';

export default async function SecurityPage({ params }: { params: { ticker: string } }) {
  const ticker = params.ticker.toUpperCase();
  const security = await prisma.security.findUnique({
    where: { ticker },
    include: { dividendEvents: { orderBy: { payDate: 'desc' } }, pricesDaily: { orderBy: { date: 'desc' }, take: 1 } }
  });
  if (!security) return notFound();

  const latestClose = Number(security.pricesDaily[0]?.close ?? 0);
  const stats = inferDividendStats(security.dividendEvents.map((d) => ({
    ticker: d.ticker, declaredDate: d.declaredDate, exDate: d.exDate, recordDate: d.recordDate, payDate: d.payDate, amount: Number(d.amount), type: d.type
  })), latestClose);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">{security.ticker} · {security.name}</h1>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded border bg-white p-3">현재가: ${latestClose.toFixed(2)}</div>
        <div className="rounded border bg-white p-3">TTM/Forward Yield: {(stats.ttmYield * 100).toFixed(2)}% / {(stats.forwardYield * 100).toFixed(2)}%</div>
        <div className="rounded border bg-white p-3">주기: {stats.frequency}</div>
        <div className="rounded border bg-white p-3">다음 예상 지급일: {stats.nextExpectedPayDate?.toISOString().slice(0, 10) ?? '-'}</div>
      </div>
      <div className="rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Dividend History</h2>
        <table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th>Ex</th><th>Pay</th><th>Amount</th><th>Type</th></tr></thead>
          <tbody>
            {security.dividendEvents.map((d) => (
              <tr key={d.id} className="border-t"><td>{d.exDate?.toISOString().slice(0, 10) ?? '-'}</td><td>{d.payDate?.toISOString().slice(0, 10) ?? '-'}</td><td>{Number(d.amount).toFixed(4)}</td><td>{d.type}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
