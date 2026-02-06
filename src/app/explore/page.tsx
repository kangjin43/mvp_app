import Link from 'next/link';
import { getTopPopularSecurities } from '@/lib/services/popularity';
import { prisma } from '@/lib/db/prisma';

export default async function ExplorePage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.toUpperCase() ?? '';
  const results = q
    ? await prisma.security.findMany({ where: { ticker: { contains: q } }, take: 20 })
    : [];
  const top = await getTopPopularSecurities(20);

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Explore Securities</h1>
      <form className="flex gap-2"><input name="q" className="w-64 rounded border p-2" placeholder="Search ticker" /><button className="rounded bg-slate-900 px-4 py-2 text-white">Search</button></form>
      {!!results.length && (
        <div className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Search Results</h2>
          {results.map((s) => <div key={s.ticker}><Link href={`/securities/${s.ticker}`} className="text-blue-600">{s.ticker} - {s.name}</Link></div>)}
        </div>
      )}
      <div className="rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Top 20 인기 배당 종목</h2>
        <table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th>Ticker</th><th>Name</th><th>Watchlist 7d</th><th>Views 7d</th><th>Score</th></tr></thead>
          <tbody>{top.map((t) => <tr className="border-t" key={t.ticker}><td><Link className="text-blue-600" href={`/securities/${t.ticker}`}>{t.ticker}</Link></td><td>{t.security.name}</td><td>{t.watchlistAdds7d}</td><td>{t.pageViews7d}</td><td>{Number(t.score).toFixed(2)}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
