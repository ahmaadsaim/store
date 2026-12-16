import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearBag } from "@/components/shop/ClearBag";
import { money } from "@/lib/format";
import { getOrderByToken, getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };
const STEPS = [["new", "Order received"], ["confirmed", "Confirmed"], ["shipped", "On its way"], ["delivered", "Delivered"]] as const;

export default async function OrderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ placed?: string }> }) {
  const [order, s, { placed }] = await Promise.all([getOrderByToken((await params).token), getSettings(), searchParams]);
  if (!order) notFound();
  const at = STEPS.findIndex(([key]) => key === order.status), cancelled = order.status === "cancelled";
  return (
    <div className="mx-auto max-w-[820px] px-4 pt-12 sm:px-8">
      {placed && <ClearBag />}
      <h1 className="wide text-4xl sm:text-5xl">{cancelled ? "This order was cancelled." : at === 3 ? "Delivered. Enjoy it." : "Thank you, we have your order."}</h1>
      <p className="mt-4 text-lg text-muted">Order {order.number}. {cancelled ? "Nothing needs to be paid." : "Keep this page’s address to check on it any time."}</p>
      {!cancelled && <ol className="mt-9 grid grid-cols-4 gap-2">{STEPS.map(([key, label], i) => <li key={key} aria-current={i === at ? "step" : undefined} className={`border-t-4 pt-3 text-sm sm:text-base ${i <= at ? "border-accent font-semibold" : "border-line text-muted"}`}>{label}</li>)}</ol>}
      <div className="mt-10 rounded bg-white p-5 sm:p-7">
        <ul className="divide-y divide-line">{order.items.map((i, n) => <li key={n} className="flex gap-4 py-4 first:pt-0"><div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm bg-[#e3e9e5]">{i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}</div><div className="flex-1"><p className="font-semibold">{i.name}</p><p className="text-sm text-muted">Size {i.size}, quantity {i.quantity}</p></div><span className="tabular-nums">{money(i.price * i.quantity, order.currency)}</span></li>)}</ul>
        <dl className="grid gap-2 border-t border-line pt-4 tabular-nums"><div className="flex justify-between"><dt>Delivery</dt><dd>{order.shipping ? money(order.shipping, order.currency) : "Free"}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>{order.status === "delivered" || cancelled ? "Total" : "To pay when it arrives"}</dt><dd>{money(order.total, order.currency)}</dd></div></dl>
      </div>
      <p className="mt-8 leading-relaxed"><strong className="font-semibold">Delivering to</strong><br />{order.customer_name}<br />{order.address}, {order.city}</p>
      {(s.phone || s.email) && <p className="mt-6 text-muted">Something wrong? Contact us at {[s.phone, s.email].filter(Boolean).join(" or ")}.</p>}
      <Link href="/shop" className="btn mt-8">Keep shopping</Link>
    </div>
  );
}
