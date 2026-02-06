import { prisma } from '@/lib/db/prisma';
import { upsertHoldingAction, deleteHoldingAction } from './server-actions';

export default async function HoldingsPage() {
  const holdings = await prisma.userHolding.findMany({ orderBy: { ticker: 'asc' } });
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">My Holdings</h1>
      <form action={upsertHoldingAction} className="grid max-w-3xl grid-cols-4 gap-2 rounded border bg-white p-4">
        <input name="ticker" placeholder="Ticker" className="rounded border p-2" required />
        <input name="quantity" placeholder="Quantity" className="rounded border p-2" required type="number" step="0.0001" />
        <input name="avgCost" placeholder="Avg Cost" className="rounded border p-2" required type="number" step="0.0001" />
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Save</button>
      </form>
      <table className="w-full rounded border bg-white text-sm">
        <thead><tr className="text-left text-slate-500"><th className="p-2">Ticker</th><th>Qty</th><th>Avg Cost</th><th /></tr></thead>
        <tbody>
          {holdings.map((h) => (
            <tr className="border-t" key={h.id}>
              <td className="p-2">{h.ticker}</td><td>{Number(h.quantity).toFixed(4)}</td><td>{Number(h.avgCost).toFixed(2)}</td>
              <td>
                <form action={deleteHoldingAction}>
                  <input type="hidden" name="id" value={h.id} />
                  <button className="text-red-600" type="submit">Delete</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
