import Link from "next/link";
import { money, type OrderStatus } from "@/lib/format";
import type { Order } from "@/lib/store";

export const STATUS_LABEL: Record<OrderStatus, string> = { new: "New", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
const COLOUR: Record<OrderStatus, string> = { new: "bg-[#ffdfc9] text-[#73290a]", confirmed: "bg-[#fff1cf] text-[#5c4300]", shipped: "bg-[#d9e8f8] text-[#123f6b]", delivered: "bg-[#d5ecdf] text-[#0f4a2c]", cancelled: "bg-[#e4e8e6] text-[#46524e]" };
export const Status = ({ status }: { status: OrderStatus }) => <span className={`inline-block rounded-sm px-2 py-0.5 text-sm font-semibold ${COLOUR[status]}`}>{STATUS_LABEL[status]}</span>;

export const when = (date: Date) => date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const Heading = ({ title, children }: { title: string; children?: React.ReactNode }) => <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="wide text-3xl">{title}</h1>{children}</div>;

export function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto rounded border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-[15px]">
        <thead className="border-b border-line text-sm text-muted"><tr><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Customer</th><th className="px-4 py-3 font-medium">Placed</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Total</th></tr></thead>
        <tbody className="divide-y divide-line">{orders.map((o) => (
          <tr key={o.id} className="relative hover:bg-paper">
            <td className="px-4 py-3.5 font-semibold"><Link href={`/admin/orders/${o.id}`} className="after:absolute after:inset-0">{o.number}</Link></td>
            <td className="px-4 py-3.5">{o.customer_name}<span className="text-muted">, {o.city}</span></td><td className="whitespace-nowrap px-4 py-3.5 text-muted">{when(o.created_at)}</td>
            <td className="px-4 py-3.5"><Status status={o.status} /></td><td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">{money(o.total, o.currency)}</td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}
