"use client";

import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CartLine } from "@/app/actions";
import { money } from "@/lib/format";
import { onCartOpen, setQuantity, useCart } from "./cart";
import { useQuote } from "./useQuote";

export function BagLine({ line, currency, onNavigate }: { line: CartLine; currency: string; onNavigate?: () => void }) {
  return (
    <li className="flex gap-4 py-4">
      <div className="relative h-28 w-[86px] shrink-0 overflow-hidden rounded-sm bg-[#e3e9e5]">
        {line.image && <Image src={line.image} alt="" fill sizes="86px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link href={`/product/${line.slug}`} onClick={onNavigate} className="font-semibold leading-snug hover:underline">{line.name}</Link>
          <span className="shrink-0 tabular-nums">{money(line.price * line.quantity, currency)}</span>
        </div>
        <p className="mt-1 text-sm text-muted">{[line.color, `Size ${line.size}`].filter(Boolean).join(", ")}</p>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded border border-line">
            <button type="button" aria-label={`One less ${line.name}`} onClick={() => setQuantity(line.id, line.size, line.quantity - 1)} className="grid size-9 place-items-center hover:bg-paper"><Minus size={15} /></button>
            <span className="min-w-6 text-center tabular-nums">{line.quantity}</span>
            <button type="button" aria-label={`One more ${line.name}`} disabled={line.quantity >= line.stock} onClick={() => setQuantity(line.id, line.size, line.quantity + 1)} className="grid size-9 place-items-center hover:bg-paper disabled:opacity-30"><Plus size={15} /></button>
          </div>
          <button type="button" onClick={() => setQuantity(line.id, line.size, 0)} className="py-2 text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
        </div>
      </div>
    </li>
  );
}

export function Bag() {
  const dialog = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);
  const count = useCart().reduce((n, i) => n + i.quantity, 0);
  const { cart, quote, notice, failed, retry } = useQuote(open);
  const show = () => { if (!dialog.current?.open) dialog.current?.showModal(); setOpen(true); };
  const close = () => dialog.current?.close();
  useEffect(() => onCartOpen(show), []);
  const left = quote && quote.freeOver > 0 && quote.shipping > 0 ? quote.freeOver - quote.subtotal : 0;

  return (
    <>
      <button type="button" onClick={show} aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`} className="relative grid size-11 place-items-center rounded hover:bg-black/5">
        <ShoppingBag size={21} />
        {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-ink">{count}</span>}
      </button>
      <dialog ref={dialog} aria-label="Your bag" onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && close()} className="drawer">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="wide text-xl">Your bag</h2>
            <button type="button" onClick={close} aria-label="Close bag" className="-mr-2 grid size-11 place-items-center rounded hover:bg-paper"><X size={20} /></button>
          </div>
          {cart.length === 0 ? (
            <div className="grid flex-1 place-content-center justify-items-center gap-4 p-6 text-center">
              {notice && <p role="status">{notice}</p>}
              <p className="text-lg">Nothing in here yet.</p>
              <Link href="/shop" onClick={close} className="btn">See all clothes</Link>
            </div>
          ) : failed ? (
            <div className="grid flex-1 place-content-center justify-items-center gap-4 p-6 text-center"><p>Your bag could not be loaded.</p><button type="button" onClick={retry} className="btn">Try again</button></div>
          ) : !quote ? (
            <p className="p-5 text-muted" role="status">Loading your bag…</p>
          ) : (
            <>
              {notice && <p role="status" className="bg-[#fff1cf] px-5 py-3 text-sm">{notice}</p>}
              <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">{quote.lines.map((l) => <BagLine key={l.id + l.size} line={l} currency={quote.currency} onNavigate={close} />)}</ul>
              <div className="border-t border-line p-5">
                {left > 0 && <p className="mb-3 text-sm text-muted">Add {money(left, quote.currency)} more for free delivery.</p>}
                <div className="mb-4 flex justify-between text-lg font-semibold"><span>Subtotal</span><span className="tabular-nums">{money(quote.subtotal, quote.currency)}</span></div>
                <Link href="/checkout" onClick={close} className="btn btn-accent w-full">Check out</Link>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
