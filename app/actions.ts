"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { transaction } from "@/lib/db";
import { isUuid } from "@/lib/format";
import { allow, visitor } from "@/lib/limit";
import { getProductsByIds, getSettings, shippingFor } from "@/lib/store";

export type CartItem = { id: string; size: string; quantity: number };
export type CartLine = CartItem & { slug: string; name: string; color: string; image: string; price: number; stock: number };
export type Quote = { lines: CartLine[]; subtotal: number; shipping: number; total: number; currency: string; freeOver: number; changed: boolean };

const MAX_QUANTITY = 10;

/** Keeps only well-formed entries: the cart comes from the visitor's browser. */
function clean(input: unknown): CartItem[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.slice(0, 50).filter((i): i is CartItem => {
    const ok = i && isUuid(i.id) && typeof i.size === "string" && i.size.length <= 20 && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= MAX_QUANTITY;
    if (!ok || seen.has(`${i.id}|${i.size}`)) return false;
    return Boolean(seen.add(`${i.id}|${i.size}`));
  });
}

/** Today's prices and stock for a bag. Prices never come from the browser. */
export async function quoteCart(input: unknown): Promise<Quote> {
  const items = clean(input), settings = await getSettings();
  const products = new Map((items.length ? await getProductsByIds(items.map((i) => i.id)) : []).map((p) => [p.id, p]));
  let changed = false;
  const lines = items.flatMap((item) => {
    const p = products.get(item.id), stock = p?.sizes.find((s) => s.size === item.size)?.stock ?? 0;
    const quantity = Math.min(item.quantity, stock);
    if (quantity !== item.quantity) changed = true;
    return p && quantity > 0 ? [{ id: p.id, size: item.size, quantity, slug: p.slug, name: p.name, color: p.color, image: p.images[0] ?? "", price: p.price, stock: Math.min(stock, MAX_QUANTITY) }] : [];
  });
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0), shipping = lines.length ? shippingFor(subtotal, settings) : 0;
  return { lines, subtotal, shipping, total: subtotal + shipping, currency: settings.currency, freeOver: settings.free_shipping_over, changed };
}

export type OrderState = { error?: string; fields?: Record<string, string>; values?: Record<string, string> };
class OutOfStock extends Error {}

export async function placeOrder(_state: OrderState, form: FormData): Promise<OrderState> {
  const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
  const values = { name: text("name", 100), email: text("email", 200), phone: text("phone", 30), address: text("address", 300), city: text("city", 80), note: text("note", 500) };
  const fields: Record<string, string> = {};
  if (values.name.length < 2) fields.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) fields.email = "Enter an email address, like name@example.com.";
  if ((values.phone.match(/\d/g) ?? []).length < 7 || !/^[\d\s()+-]+$/.test(values.phone)) fields.phone = "Enter a phone number the courier can call.";
  if (values.address.length < 5) fields.address = "Enter your street address.";
  if (values.city.length < 2) fields.city = "Enter your city.";
  if (Object.keys(fields).length) return { fields, values, error: "Check the marked fields." };

  let items: unknown = null;
  try { items = JSON.parse(String(form.get("items"))); } catch {}
  const key = form.get("key"), quote = await quoteCart(items);
  if (!isUuid(key)) return { values, error: "Reload the page and try again." };
  if (!quote.lines.length) return { values, error: "Your bag is empty, or everything in it has sold out." };
  // The shopper agreed to a total on screen; never charge a different one without showing it first.
  if (quote.changed || quote.total !== Number(form.get("total"))) return { values, error: "Prices or stock changed while you were shopping. Check your bag, then place the order again." };
  if (!(await allow(`order:${await visitor()}`, 15, 60))) return { values, error: "Too many orders from this connection. Try again in an hour." };

  let token: string;
  try {
    token = await transaction(async (db) => {
      const fresh = randomBytes(18).toString("base64url");
      const { rows } = await db.query(
        `INSERT INTO orders (token, request_key, customer_name, email, phone, address, city, note, currency, subtotal, shipping, total)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT (request_key) DO NOTHING RETURNING id`,
        [fresh, key, values.name, values.email, values.phone, values.address, values.city, values.note, quote.currency, quote.subtotal, quote.shipping, quote.total]);
      // The same form sent twice: show the order that already exists.
      if (!rows[0]) return (await db.query("SELECT token FROM orders WHERE request_key = $1", [key])).rows[0].token as string;
      // A fixed order of rows, so two orders never wait on each other.
      for (const line of [...quote.lines].sort((a, b) => `${a.id}${a.size}`.localeCompare(`${b.id}${b.size}`))) {
        const taken = await db.query("UPDATE product_sizes SET stock = stock - $3 WHERE product_id = $1 AND size = $2 AND stock >= $3", [line.id, line.size, line.quantity]);
        if (!taken.rowCount) throw new OutOfStock(`${line.name} in size ${line.size} just sold out. Update your bag and try again.`);
        await db.query("INSERT INTO order_items (order_id, product_id, name, image, size, price, quantity) VALUES ($1, $2, $3, $4, $5, $6, $7)",
          [rows[0].id, line.id, line.color ? `${line.name}, ${line.color}` : line.name, line.image, line.size, line.price, line.quantity]);
      }
      return fresh;
    });
  } catch (error) {
    if (error instanceof OutOfStock) return { values, error: error.message };
    console.error("[order]", error);
    return { values, error: "The order could not be saved. Nothing was ordered. Try again." };
  }
  redirect(`/order/${token}?placed=1`);
}
