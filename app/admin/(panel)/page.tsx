import Link from "next/link";
import { Heading, OrderTable } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings, listOrders } from "@/lib/store";

export default async function OverviewPage() {
  await requireAdmin();
  const s = await getSettings();
  const [totals, orders, low] = await Promise.all([
    one<{ waiting: number; month: number; sales: string }>(`SELECT count(*) FILTER (WHERE status = 'new')::int AS waiting,
      count(*) FILTER (WHERE status <> 'cancelled' AND created_at > now() - interval '30 days')::int AS month,
      COALESCE(sum(total) FILTER (WHERE status <> 'cancelled' AND currency = $1 AND created_at > now() - interval '30 days'), 0) AS sales FROM orders`, [s.currency]),
    listOrders(undefined, 6),
    query<{ id: string; name: string; color: string; size: string; stock: number }>(`SELECT p.id, p.name, p.color, z.size, z.stock FROM product_sizes z JOIN products p ON p.id = z.product_id
      WHERE p.active AND z.stock <= 3 ORDER BY z.stock, p.name LIMIT 8`),
  ]);
  return (
    <>
      <Heading title="Overview"><Link href="/admin/products/new" className="btn">Add product</Link></Heading>
      <dl className="grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-3">
        {[["Orders waiting for you", String(totals!.waiting)], ["Orders, last 30 days", String(totals!.month)], ["Sales, last 30 days", money(Number(totals!.sales), s.currency)]].map(([label, value]) => <div key={label} className="bg-white p-5"><dt className="text-muted">{label}</dt><dd className="wide mt-2 text-3xl">{value}</dd></div>)}
      </dl>
      <h2 className="mb-3 mt-9 text-xl font-semibold">Latest orders</h2>
      {orders.length ? <OrderTable orders={orders} /> : <p className="rounded border border-line bg-white p-5 text-muted">No orders yet. They show up here as soon as someone checks out.</p>}
      {low.length > 0 && <><h2 className="mb-3 mt-9 text-xl font-semibold">Running low</h2><ul className="divide-y divide-line rounded border border-line bg-white">{low.map((l) => <li key={l.id + l.size}><Link href={`/admin/products/${l.id}`} className="flex justify-between gap-4 px-4 py-3 hover:bg-paper"><span>{l.name}<span className="text-muted">{l.color && `, ${l.color}`}, size {l.size}</span></span><span className="shrink-0 font-semibold">{l.stock ? `${l.stock} left` : "Sold out"}</span></Link></li>)}</ul></>}
    </>
  );
}
