import "server-only";
import { cache } from "react";
import { one, query } from "./db";
import type { OrderStatus } from "./format";

export type Settings = {
  name: string; logo: string; announcement: string; hero_title: string; hero_text: string; hero_image: string; about: string; accent: string;
  currency: string; shipping_fee: number; free_shipping_over: number; email: string; phone: string; address: string; instagram: string;
};
export type Category = { id: string; name: string; slug: string; products: number };
export type Size = { size: string; stock: number };
export type Product = {
  id: string; slug: string; name: string; description: string; color: string; price: number; compare_at: number | null;
  category_id: string | null; category: string | null; category_slug: string | null; images: string[]; featured: boolean; active: boolean; sizes: Size[];
};
export type OrderItem = { name: string; image: string; size: string; price: number; quantity: number };
export type Order = {
  id: string; number: number; token: string; status: OrderStatus; customer_name: string; email: string; phone: string; address: string; city: string; note: string;
  currency: string; subtotal: number; shipping: number; total: number; created_at: Date; items: OrderItem[];
};

export const getSettings = cache(async () => (await one<Settings>("SELECT * FROM settings WHERE id = 1"))!);

/** Categories with the number of products a shopper can see in each. */
export const getCategories = cache(() =>
  query<Category>(`SELECT c.id, c.name, c.slug, count(p.id)::int AS products FROM categories c
    LEFT JOIN products p ON p.category_id = c.id AND p.active GROUP BY c.id ORDER BY c.position, c.name`));

const PRODUCT = `SELECT p.*, c.name AS category, c.slug AS category_slug,
  COALESCE((SELECT json_agg(json_build_object('size', s.size, 'stock', s.stock) ORDER BY s.position) FROM product_sizes s WHERE s.product_id = p.id), '[]') AS sizes
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

const SORTS = { new: "p.created_at DESC", low: "p.price, p.created_at DESC", high: "p.price DESC, p.created_at DESC" };
export type Sort = keyof typeof SORTS;
export const isSort = (text: unknown): text is Sort => typeof text === "string" && Object.hasOwn(SORTS, text);

export function listProducts({ category, search, sale, featured, sort = "new", limit = 200 }: { category?: string; search?: string; sale?: boolean; featured?: boolean; sort?: Sort; limit?: number } = {}) {
  const where = ["p.active"], params: unknown[] = [];
  if (category) where.push(`c.slug = $${params.push(category)}`);
  if (search) {
    const n = params.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
    where.push(`(p.name ILIKE $${n} OR p.color ILIKE $${n} OR c.name ILIKE $${n})`);
  }
  if (sale) where.push("p.compare_at IS NOT NULL");
  if (featured) where.push("p.featured");
  return query<Product>(`${PRODUCT} WHERE ${where.join(" AND ")} ORDER BY ${SORTS[sort]} LIMIT $${params.push(limit)}`, params);
}
export const getProduct = cache((slug: string) => one<Product>(`${PRODUCT} WHERE p.slug = $1 AND p.active`, [slug]));
export const getProductsByIds = (ids: string[]) => query<Product>(`${PRODUCT} WHERE p.id = ANY($1) AND p.active`, [ids]);

/** For the admin panel: hidden products too. Callers check the login first. */
export const listAllProducts = () => query<Product>(`${PRODUCT} ORDER BY p.created_at DESC`);
export const getAnyProduct = (id: string) => one<Product>(`${PRODUCT} WHERE p.id = $1`, [id]);

const ORDER = `SELECT o.*, (SELECT json_agg(json_build_object('name', i.name, 'image', i.image, 'size', i.size, 'price', i.price, 'quantity', i.quantity) ORDER BY i.name, i.size)
  FROM order_items i WHERE i.order_id = o.id) AS items FROM orders o`;
export const getOrderByToken = (token: string) => one<Order>(`${ORDER} WHERE o.token = $1`, [token]);
export const getOrder = (id: string) => one<Order>(`${ORDER} WHERE o.id = $1`, [id]);
export const listOrders = (status?: OrderStatus, limit = 300) =>
  query<Order>(`${ORDER} WHERE ($1::text IS NULL OR o.status = $1) ORDER BY o.created_at DESC LIMIT $2`, [status ?? null, limit]);

export const shippingFor = (subtotal: number, s: Settings) => (s.free_shipping_over > 0 && subtotal >= s.free_shipping_over ? 0 : s.shipping_fee);
