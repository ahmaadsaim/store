import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusForm } from "@/components/admin/forms";
import { Heading, Status, when } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { isUuid, money } from "@/lib/format";
import { getOrder } from "@/lib/store";

export const metadata: Metadata = { title: "Order" };

export default async function OrderAdminPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params, o = isUuid(id) ? await getOrder(id) : null;
  if (!o) notFound();
  return (
    <>
      <Link href="/admin/orders" className="mb-3 inline-block py-2 text-muted underline underline-offset-4">All orders</Link>
      <Heading title={`Order ${o.number}`}><Status status={o.status} /></Heading>
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded border border-line bg-white p-5">
          <p className="text-muted">Placed {when(o.created_at)}</p>
          <ul className="mt-3 divide-y divide-line">{o.items.map((i, n) => <li key={n} className="flex gap-4 py-3"><div className="relative h-16 w-[52px] shrink-0 overflow-hidden rounded-sm bg-paper">{i.image && <Image src={i.image} alt="" fill sizes="52px" className="object-cover" />}</div><div className="flex-1"><p className="font-semibold">{i.name}</p><p className="text-sm text-muted">Size {i.size}, quantity {i.quantity}</p></div><span className="tabular-nums">{money(i.price * i.quantity, o.currency)}</span></li>)}</ul>
          <dl className="grid gap-1.5 border-t border-line pt-4 tabular-nums"><div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.subtotal, o.currency)}</dd></div><div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping ? money(o.shipping, o.currency) : "Free"}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>Cash to collect</dt><dd>{money(o.total, o.currency)}</dd></div></dl>
        </section>
        <div className="grid gap-5">
          <section className="rounded border border-line bg-white p-5"><h2 className="mb-3 text-lg font-semibold">Update</h2><StatusForm id={o.id} status={o.status} /></section>
          <section className="break-words rounded border border-line bg-white p-5 leading-relaxed"><h2 className="mb-3 text-lg font-semibold">Customer</h2><p>{o.customer_name}</p><p>{o.address}</p><p>{o.city}</p><p className="mt-3"><a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">{o.phone}</a></p><p><a href={`mailto:${o.email}`} className="underline underline-offset-4">{o.email}</a></p>{o.note && <p className="mt-3 whitespace-pre-line rounded bg-paper p-3">{o.note}</p>}<Link href={`/order/${o.token}`} className="mt-3 inline-block py-1 underline underline-offset-4">Page the customer sees</Link></section>
        </div>
      </div>
    </>
  );
}
