"use client";

import { useEffect, useState } from "react";
import { quoteCart, type Quote } from "@/app/actions";
import { replaceCart, useCart } from "./cart";

/** Live prices and stock for the bag. Sold-out or reduced items are corrected in the bag too. */
export function useQuote(active = true) {
  const cart = useCart(), [quote, setQuote] = useState<Quote | null>(null), [notice, setNotice] = useState(""), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!active) return;
    let current = true;
    quoteCart(cart).then((next) => {
      if (!current) return;
      setQuote(next);
      setFailed(false);
      if (next.changed) {
        setNotice("Some items sold out or have less stock, so we updated your bag.");
        replaceCart(next.lines.map(({ id, size, quantity }) => ({ id, size, quantity })));
      }
    }, () => current && setFailed(true));
    return () => { current = false; };
  }, [cart, active, attempt]);
  return { cart, quote, notice, failed, retry: () => setAttempt((n) => n + 1) };
}
