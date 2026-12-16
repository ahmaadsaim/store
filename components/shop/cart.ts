"use client";

import { useSyncExternalStore } from "react";
import type { CartItem } from "@/app/actions";

/** The bag: product ids, sizes and quantities in this browser. Prices always come from the server. */
const KEY = "bag", CHANGED = "bag-changed", OPEN = "bag-open";
const EMPTY: CartItem[] = [];
let raw: string | null = null, items = EMPTY;

function read() {
  let next: string | null = null;
  try { next = localStorage.getItem(KEY); } catch {}
  if (next !== raw) {
    raw = next;
    try { const parsed = JSON.parse(next ?? "[]"); items = Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.id === "string" && typeof i.size === "string" && i.quantity > 0) : EMPTY; } catch { items = EMPTY; }
  }
  return items;
}
function write(next: CartItem[]) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  dispatchEvent(new Event(CHANGED));
}
function subscribe(notify: () => void) {
  addEventListener(CHANGED, notify);
  addEventListener("storage", notify);
  return () => { removeEventListener(CHANGED, notify); removeEventListener("storage", notify); };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export function addToCart(id: string, size: string, max: number) {
  const now = read(), found = now.find((i) => i.id === id && i.size === size);
  write(found ? now.map((i) => (i === found ? { ...i, quantity: Math.min(i.quantity + 1, max, 10) } : i)) : [...now, { id, size, quantity: 1 }]);
  dispatchEvent(new Event(OPEN));
}
export const setQuantity = (id: string, size: string, quantity: number) =>
  write(read().flatMap((i) => (i.id === id && i.size === size ? (quantity > 0 ? [{ ...i, quantity }] : []) : [i])));
export const replaceCart = write;
export const onCartOpen = (open: () => void) => { addEventListener(OPEN, open); return () => removeEventListener(OPEN, open); };
