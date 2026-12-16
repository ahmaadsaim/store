import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Heading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/format";
import { getSettings, listAllProducts } from "@/lib/store";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  await requireAdmin();
  const [s, products] = await Promise.all([getSettings(), listAllProducts()]);
  return (
    <>
      <Heading title="Products"><Link href="/admin/products/new" className="btn">Add product</Link></Heading>
      {products.length ? (
        <ul className="divide-y divide-line rounded border border-line bg-white">{products.map((p) => {
          const stock = p.sizes.reduce((n, z) => n + z.stock, 0);
          return <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-paper">
            <span className="relative h-16 w-[52px] shrink-0 overflow-hidden rounded-sm bg-paper">{p.images[0] && <Image src={p.images[0]} alt="" fill sizes="52px" className="object-cover" />}</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{p.name}</span><span className="block text-sm text-muted">{[p.color, p.category ?? "No category", !p.active && "Hidden from the store"].filter(Boolean).join(", ")}</span></span>
            <span className={`hidden w-24 shrink-0 text-right text-[15px] sm:block ${stock ? "text-muted" : "font-semibold text-[#b3261e]"}`}>{stock ? `${stock} in stock` : "Sold out"}</span><span className="w-28 shrink-0 text-right tabular-nums">{money(p.price, s.currency)}</span>
          </Link></li>;
        })}</ul>
      ) : <p className="rounded border border-line bg-white p-5 text-muted">No products yet. Add your first one to open the store.</p>}
    </>
  );
}
