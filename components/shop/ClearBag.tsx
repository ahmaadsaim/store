"use client";

import { useEffect } from "react";
import { replaceCart } from "./cart";

/** Empties the bag once after an order, then cleans the address so a reload leaves a new bag alone. */
export function ClearBag() {
  useEffect(() => { replaceCart([]); history.replaceState(null, "", location.pathname); }, []);
  return null;
}
