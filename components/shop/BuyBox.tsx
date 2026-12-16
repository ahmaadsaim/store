"use client";

import { useState } from "react";
import { addToCart } from "./cart";

export function BuyBox({ id, sizes }: { id: string; sizes: { size: string; stock: number }[] }) {
  const [size, setSize] = useState(sizes.length === 1 && sizes[0].stock ? sizes[0].size : ""), [missing, setMissing] = useState(false);
  const chosen = sizes.find((s) => s.size === size), soldOut = sizes.every((s) => !s.stock);
  return (
    <div className="mt-7">
      <fieldset aria-describedby="size-note">
        <legend className="mb-3 font-semibold">Size</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <label key={s.size} className={`relative grid h-12 min-w-14 place-items-center rounded border px-4 has-focus-visible:outline-3 has-focus-visible:outline-accent ${s.size === size ? "border-pine bg-pine text-white" : s.stock ? "border-[#9aa8a2] bg-white hover:border-pine" : "cursor-not-allowed border-line text-[#6d7a75] line-through"}`}>
              <input type="radio" name="size" value={s.size} checked={s.size === size} disabled={!s.stock} onChange={() => { setSize(s.size); setMissing(false); }} className="sr-only" />{s.size}{!s.stock && <span className="sr-only">, sold out</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <p id="size-note" role="status" className={`mt-3 min-h-6 text-sm ${missing ? "font-semibold text-[#b3261e]" : "text-muted"}`}>{missing ? "Choose a size first." : chosen && chosen.stock <= 5 ? `Only ${chosen.stock} left in this size.` : ""}</p>
      <button type="button" disabled={soldOut} onClick={() => (chosen ? addToCart(id, chosen.size, chosen.stock) : setMissing(true))} className="btn btn-accent mt-1 w-full text-lg">{soldOut ? "Sold out" : "Add to bag"}</button>
    </div>
  );
}
