import type { Metadata } from "next";
import Link from "next/link";
import { Grid } from "@/components/shop/ProductCard";
import { SortSelect } from "@/components/shop/SortSelect";
import { getCategories, getSettings, isSort, listProducts } from "@/lib/store";

type Search = Promise<Record<string, string | string[] | undefined>>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 80) || undefined;

async function read(searchParams: Search) {
  const p = await searchParams, sort = first(p.sort), category = first(p.category), search = first(p.q), sale = first(p.sale) === "1";
  const categories = await getCategories(), found = categories.find((c) => c.slug === category);
  return { category, search, sale, sort: isSort(sort) ? sort : undefined, categories, title: search ? `Results for “${search}”` : found ? found.name : sale ? "Sale" : "All clothes" };
}

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  return { title: (await read(searchParams)).title };
}

export default async function ShopPage({ searchParams }: { searchParams: Search }) {
  const { category, search, sale, sort, categories, title } = await read(searchParams);
  const [s, products] = await Promise.all([getSettings(), listProducts({ category, search, sale, sort })]);
  const chip = "block whitespace-nowrap rounded-full border px-4 py-2 text-[15px]", on = "border-pine bg-pine text-white", off = "border-line bg-white hover:border-pine";
  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-8">
      <h1 className="wide text-4xl sm:text-5xl">{title}</h1>
      <div className="mt-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Filter by category" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"><ul className="flex gap-2 py-1 sm:flex-wrap">
          <li><Link href="/shop" aria-current={!category && !sale && !search ? "page" : undefined} className={`${chip} ${!category && !sale && !search ? on : off}`}>All</Link></li>
          {categories.filter((c) => c.products).map((c) => <li key={c.id}><Link href={`/shop?category=${c.slug}`} aria-current={c.slug === category ? "page" : undefined} className={`${chip} ${c.slug === category ? on : off}`}>{c.name}</Link></li>)}
          <li><Link href="/shop?sale=1" aria-current={sale ? "page" : undefined} className={`${chip} ${sale ? on : off}`}>Sale</Link></li>
        </ul></nav>
        <SortSelect value={sort ?? "new"} />
      </div>
      <p className="mb-6 mt-5 text-muted" role="status">{products.length} {products.length === 1 ? "item" : "items"}</p>
      {products.length ? <Grid products={products} currency={s.currency} /> : <div className="grid justify-items-start gap-4 py-12"><p className="text-lg">Nothing matches that. Try another word or category.</p><Link href="/shop" className="btn">See all clothes</Link></div>}
    </div>
  );
}
