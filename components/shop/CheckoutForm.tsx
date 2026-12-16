"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { placeOrder, type OrderState } from "@/app/actions";
import { money } from "@/lib/format";
import { BagLine } from "./Bag";
import { useQuote } from "./useQuote";

const FIELDS = [
  { name: "name", label: "Full name", auto: "name" },
  { name: "email", label: "Email", auto: "email", type: "email" },
  { name: "phone", label: "Phone", auto: "tel", type: "tel" },
  { name: "address", label: "Street address", auto: "street-address" },
  { name: "city", label: "City", auto: "address-level2" },
];

export function CheckoutForm() {
  const { cart, quote, notice, failed, retry } = useQuote();
  // One key per visit to this page, so pressing the button twice never makes two orders.
  const [key] = useState(() => (typeof window === "undefined" ? "" : newKey()));
  const [state, action, pending] = useActionState<OrderState, FormData>(async (previous, form) => {
    const next = await placeOrder(previous, form);
    if (next?.error && !next.fields) retry();
    return next;
  }, {});

  if (failed) return <div className="grid justify-items-start gap-4"><p className="text-lg">Your bag could not be loaded.</p><button type="button" onClick={retry} className="btn">Try again</button></div>;
  if (!quote) return <p role="status" className="text-muted">Loading your bag…</p>;
  if (!cart.length) return <div className="grid justify-items-start gap-5">{notice && <p role="status">{notice}</p>}<p className="text-lg">Your bag is empty.</p><Link href="/shop" className="btn">See all clothes</Link></div>;

  return (
    <div className="grid gap-12 md:grid-cols-[1.1fr_1fr]">
      <form action={action} noValidate className="grid content-start gap-5">
        <h2 className="text-xl font-semibold">Where should it go?</h2>
        <input type="hidden" name="key" value={key} suppressHydrationWarning /><input type="hidden" name="items" value={JSON.stringify(cart)} /><input type="hidden" name="total" value={quote.total} />
        {FIELDS.map((f) => {
          const error = state.fields?.[f.name];
          return <div key={f.name}><label htmlFor={f.name} className="mb-1.5 block font-medium">{f.label}</label><input id={f.name} name={f.name} type={f.type ?? "text"} autoComplete={f.auto} required defaultValue={state.values?.[f.name]} aria-invalid={Boolean(error)} aria-describedby={error ? `${f.name}-error` : undefined} className="field" />{error && <p id={`${f.name}-error`} className="mt-1.5 text-sm font-medium text-[#b3261e]">{error}</p>}</div>;
        })}
        <div><label htmlFor="note" className="mb-1.5 block font-medium">Note for the courier (optional)</label><textarea id="note" name="note" rows={2} defaultValue={state.values?.note} className="field" /></div>
        <p className="rounded bg-white p-4"><strong className="font-semibold">Pay in cash</strong> when your order arrives. You don’t pay anything now.</p>
        {state.error && <p role="alert" className="rounded bg-[#fbe4e1] p-4 font-medium text-[#8c1d18]">{state.error}</p>}
        <button disabled={pending || !quote.lines.length} className="btn btn-accent w-full text-lg">{pending ? "Placing your order…" : `Place order for ${money(quote.total, quote.currency)}`}</button>
      </form>
      <section aria-label="Your order" className="order-first self-start rounded bg-white p-5 md:order-last">
        <h2 className="text-xl font-semibold">Your order</h2>
        {notice && <p role="status" className="mt-3 rounded bg-[#fff1cf] p-3 text-sm">{notice}</p>}
        <ul className="divide-y divide-line">{quote.lines.map((l) => <BagLine key={l.id + l.size} line={l} currency={quote.currency} />)}</ul>
        <dl className="grid gap-2 border-t border-line pt-4 tabular-nums">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(quote.subtotal, quote.currency)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{quote.shipping ? money(quote.shipping, quote.currency) : "Free"}</dd></div>
          <div className="flex justify-between text-xl font-semibold"><dt>Total</dt><dd>{money(quote.total, quote.currency)}</dd></div>
        </dl>
      </section>
    </div>
  );
}

/** crypto.randomUUID needs https, which a phone on the local network does not have. */
function newKey() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
