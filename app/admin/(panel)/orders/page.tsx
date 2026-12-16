import type { Metadata } from "next";
import Link from "next/link";
import { Heading, OrderTable, STATUS_LABEL } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/format";
import { listOrders } from "@/lib/store";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const asked = (await searchParams).status, status = ORDER_STATUSES.find((s) => s === asked), orders = await listOrders(status);
  return (
    <>
      <Heading title="Orders" />
      <nav aria-label="Filter orders" className="mb-5 flex flex-wrap gap-2">{[undefined, ...ORDER_STATUSES].map((s) => <Link key={s ?? "all"} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} aria-current={s === status ? "page" : undefined} className={`rounded-full border px-4 py-2 text-[15px] ${s === status ? "border-pine bg-pine text-white" : "border-line bg-white hover:border-pine"}`}>{s ? STATUS_LABEL[s] : "All"}</Link>)}</nav>
      {orders.length ? <OrderTable orders={orders} /> : <p className="rounded border border-line bg-white p-5 text-muted">{status ? "No orders with this status." : "No orders yet. They show up here as soon as someone checks out."}</p>}
    </>
  );
}
