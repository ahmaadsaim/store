"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminReady, checkLogin, endSession, MIN_PASSWORD, requireAdmin, startSession } from "@/lib/auth";
import { one, query, transaction } from "@/lib/db";
import { CURRENCIES, isUuid, ORDER_STATUSES, slugify } from "@/lib/format";
import { BadImage, saveImage } from "@/lib/images";
import { allow, clearLimit, visitor } from "@/lib/limit";

export type FormState = { error?: string; saved?: number };
const text = (form: FormData, name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
const amount = (form: FormData, name: string) => {
  const raw = text(form, name, 20).replace(/,/g, "");
  return raw === "" ? 0 : /^\d{1,7}(\.\d{1,2})?$/.test(raw) ? Math.round(Number(raw) * 100) : NaN;
};
const files = (form: FormData, name: string) => form.getAll(name).filter((f): f is File => f instanceof File && f.size > 0);
const done = () => { revalidatePath("/", "layout"); return { saved: Date.now() }; };
const failed = (error: unknown): FormState => {
  if (error instanceof BadImage) return { error: error.message };
  console.error("[admin]", error);
  return { error: "That could not be saved. Try again." };
};

export async function signIn(_state: FormState, form: FormData): Promise<FormState> {
  if (!adminReady()) return { error: `The admin login is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD (at least ${MIN_PASSWORD} characters) to the server's settings.` };
  const key = `login:${await visitor()}`;
  // Counted before the check. The second limit covers guesses spread over many addresses.
  if (!(await allow(key, 5, 15)) || !(await allow("login:all", 100, 15))) return { error: "Too many tries. Wait 15 minutes, then sign in again." };
  if (!checkLogin(text(form, "email", 200), String(form.get("password") ?? "").slice(0, 500))) return { error: "The email or password is wrong." };
  await clearLimit(key);
  await startSession();
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

export async function saveProduct(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id", 40), name = text(form, "name", 120), color = text(form, "color", 40), category = text(form, "category", 40);
  const price = amount(form, "price"), was = amount(form, "compare_at");
  if (id && !isUuid(id)) return { error: "This product no longer exists." };
  if (!name) return { error: "Enter a product name." };
  if (!(price > 0)) return { error: "Enter a price, like 2500." };
  if (Number.isNaN(was) || (was && was <= price)) return { error: "The old price must be higher than the price. Leave it empty if there is no sale." };
  const names = form.getAll("size").map((s) => String(s).trim().slice(0, 20)), stocks = form.getAll("stock").map((s) => Number(s || 0));
  const sizes = names.map((size, i) => ({ size, stock: stocks[i] })).filter((s) => s.size);
  if (!sizes.length) return { error: "Add at least one size. For something with no sizes, use “One size”." };
  if (new Set(sizes.map((s) => s.size.toLowerCase())).size !== sizes.length) return { error: "Two sizes have the same name." };
  if (sizes.some((s) => !Number.isInteger(s.stock) || s.stock < 0 || s.stock > 99999)) return { error: "Stock must be a whole number, 0 or more." };

  let saved = id;
  try {
    const existing = id ? await one<{ images: string[] }>("SELECT images FROM products WHERE id = $1", [id]) : null;
    if (id && !existing) return { error: "This product no longer exists." };
    const kept = form.getAll("keep").map(String).filter((src) => existing?.images.includes(src));
    const added = files(form, "photos");
    if (kept.length + added.length > 8) return { error: "A product can have up to 8 pictures." };
    const images = [...kept];
    for (const file of added) images.push(await saveImage(file));
    const values = [name, text(form, "description", 3000), color, price, was || null, isUuid(category) ? category : null, images, form.get("featured") === "on", form.get("active") === "on"];
    saved = await transaction(async (db) => {
      let productId = id;
      if (id) await db.query("UPDATE products SET name=$2, description=$3, color=$4, price=$5, compare_at=$6, category_id=$7, images=$8, featured=$9, active=$10 WHERE id=$1", [id, ...values]);
      else {
        const base = slugify(`${name} ${color}`) || "product";
        const taken = new Set((await db.query("SELECT slug FROM products WHERE slug LIKE $1", [`${base}%`])).rows.map((r) => r.slug));
        let slug = base;
        for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
        productId = (await db.query("INSERT INTO products (name, description, color, price, compare_at, category_id, images, featured, active, slug) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id", [...values, slug])).rows[0].id;
      }
      await db.query("DELETE FROM product_sizes WHERE product_id = $1 AND NOT (size = ANY($2))", [productId, sizes.map((s) => s.size)]);
      for (const [i, s] of sizes.entries()) await db.query("INSERT INTO product_sizes (product_id, size, stock, position) VALUES ($1,$2,$3,$4) ON CONFLICT (product_id, size) DO UPDATE SET stock = excluded.stock, position = excluded.position", [productId, s.size, s.stock, i]);
      return productId;
    });
  } catch (error) {
    return failed(error);
  }
  const result = done();
  if (!id) redirect(`/admin/products/${saved}?added=1`);
  return result;
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 40);
  // Past orders keep their own copy of the name, picture and price.
  if (isUuid(id)) await query("DELETE FROM products WHERE id = $1", [id]);
  done();
  redirect("/admin/products");
}

export async function setOrderStatus(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id", 40), status = ORDER_STATUSES.find((s) => s === form.get("status"));
  if (!isUuid(id) || !status) return { error: "Choose a status." };
  try {
    const error = await transaction(async (db) => {
      const order = (await db.query("SELECT status FROM orders WHERE id = $1 FOR UPDATE", [id])).rows[0];
      if (!order) return "This order no longer exists.";
      if (order.status === status) return null;
      if (order.status === "cancelled") return "A cancelled order can't be reopened, because its items went back into stock.";
      if (status === "cancelled") {
        await db.query(`UPDATE product_sizes s SET stock = s.stock + i.quantity FROM (SELECT product_id, size, sum(quantity)::int AS quantity FROM order_items WHERE order_id = $1 GROUP BY 1, 2) i
          WHERE s.product_id = i.product_id AND s.size = i.size`, [id]);
      }
      await db.query("UPDATE orders SET status = $2 WHERE id = $1", [id, status]);
      return null;
    });
    return error ? { error } : done();
  } catch (error) {
    return failed(error);
  }
}

export async function saveCategory(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id", 40), name = text(form, "name", 40), slug = slugify(name);
  if (!slug) return { error: "Enter a category name." };
  try {
    if (await one("SELECT 1 FROM categories WHERE slug = $1 AND id::text <> $2", [slug, id])) return { error: `There is already a category called ${name}.` };
    if (isUuid(id)) await query("UPDATE categories SET name = $2, slug = $3 WHERE id = $1", [id, name, slug]);
    else await query("INSERT INTO categories (name, slug, position) SELECT $1, $2, COALESCE(max(position), 0) + 1 FROM categories", [name, slug]);
    return done();
  } catch (error) {
    return failed(error);
  }
}

export async function deleteCategory(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 40);
  if (isUuid(id)) await query("DELETE FROM categories WHERE id = $1", [id]);
  done();
}

export async function saveSettings(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = text(form, "name", 60), accent = text(form, "accent", 7).toLowerCase(), currency = text(form, "currency", 3);
  const fee = amount(form, "shipping_fee"), free = amount(form, "free_shipping_over"), instagram = text(form, "instagram", 60).replace(/^.*instagram\.com\//i, "").replace(/^@|[/?].*$/g, "");
  if (!name) return { error: "Enter your store's name." };
  if (!/^#[0-9a-f]{6}$/.test(accent)) return { error: "Choose an accent colour." };
  if (!CURRENCIES.some((c) => c === currency)) return { error: "Choose a currency." };
  if (Number.isNaN(fee) || Number.isNaN(free)) return { error: "Enter delivery amounts as numbers, like 250." };
  if (instagram && !/^[\w.]{1,30}$/.test(instagram)) return { error: "Enter only your Instagram name, like mystore." };
  try {
    const now = await one<{ logo: string; hero_image: string }>("SELECT logo, hero_image FROM settings WHERE id = 1");
    const picture = async (field: "logo" | "hero_image", size: number) => {
      const [file] = files(form, field);
      return file ? saveImage(file, size) : form.get(`${field}_remove`) === "on" ? "" : now![field];
    };
    const logo = await picture("logo", 800), hero = await picture("hero_image", 2200);
    await query(`UPDATE settings SET name=$1, logo=$2, announcement=$3, hero_title=$4, hero_text=$5, hero_image=$6, about=$7, accent=$8, currency=$9,
        shipping_fee=$10, free_shipping_over=$11, email=$12, phone=$13, address=$14, instagram=$15 WHERE id = 1`,
      [name, logo, text(form, "announcement", 140), text(form, "hero_title", 90), text(form, "hero_text", 240), hero, text(form, "about", 400), accent, currency, fee, free,
        text(form, "email", 200), text(form, "phone", 30), text(form, "address", 300), instagram]);
    return done();
  } catch (error) {
    return failed(error);
  }
}
