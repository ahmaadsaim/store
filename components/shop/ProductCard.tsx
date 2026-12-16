import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/format";
import type { Product } from "@/lib/store";

export function Price({ product, currency, className = "" }: { product: Pick<Product, "price" | "compare_at">; currency: string; className?: string }) {
  return (
    <span className={`tabular-nums ${className}`}>
      {product.compare_at ? <><span className="sr-only">Now </span><span className="font-semibold text-[#a8380a]">{money(product.price, currency)}</span> <span className="sr-only">was </span><s className="text-muted">{money(product.compare_at, currency)}</s></> : money(product.price, currency)}
    </span>
  );
}

export function ProductCard({ product, currency, eager = false }: { product: Product; currency: string; eager?: boolean }) {
  const soldOut = product.sizes.every((s) => s.stock === 0), [front, back] = product.images;
  const off = product.compare_at ? Math.round((1 - product.price / product.compare_at) * 100) : 0;
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#e3e9e5]">
        {front && <Image src={front} alt="" fill loading={eager ? "eager" : "lazy"} sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
        {back && <Image src={back} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
        {(soldOut || off > 0) && <span className={`absolute left-2 top-2 rounded-sm px-2 py-1 text-xs font-bold ${soldOut ? "bg-white text-ink" : "bg-accent text-accent-ink"}`}>{soldOut ? "Sold out" : `${off}% off`}</span>}
      </div>
      <h3 className="mt-3 font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
      {product.color && <p className="mt-0.5 text-sm text-muted">{product.color}</p>}
      <Price product={product} currency={currency} className="mt-1 block text-[15px]" />
    </Link>
  );
}

export const Grid = ({ products, currency }: { products: Product[]; currency: string }) => (
  <ul className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">{products.map((p, i) => <li key={p.id}><ProductCard product={p} currency={currency} eager={i < 4} /></li>)}</ul>
);
