import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/shop/BuyBox";
import { Gallery } from "@/components/shop/Gallery";
import { Grid, Price } from "@/components/shop/ProductCard";
import { money } from "@/lib/format";
import { getProduct, getSettings, listProducts } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 160), openGraph: p.images[0] ? { images: [p.images[0]] } : undefined } : {};
}

export default async function ProductPage({ params }: Props) {
  const [p, s] = await Promise.all([getProduct((await params).slug), getSettings()]);
  if (!p) notFound();
  const more = (await listProducts({ category: p.category_slug ?? undefined, limit: 5 })).filter((o) => o.id !== p.id).slice(0, 4);
  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-6 sm:px-8">
      <nav aria-label="Where you are" className="mb-5 text-sm text-muted"><Link href="/shop" className="py-2 hover:underline">All clothes</Link>{p.category && <> / <Link href={`/shop?category=${p.category_slug}`} className="py-2 hover:underline">{p.category}</Link></>}</nav>
      <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] lg:gap-16">
        <Gallery key={p.id} images={p.images} name={p.name} />
        <div className="md:sticky md:top-24 md:self-start">
          <h1 className="wide text-3xl sm:text-4xl lg:text-5xl">{p.name}</h1>
          {p.color && <p className="mt-3 text-muted">{p.color}</p>}
          <Price product={p} currency={s.currency} className="mt-4 block text-2xl" />
          <BuyBox id={p.id} sizes={p.sizes} />
          {p.description && <p className="mt-8 max-w-prose whitespace-pre-line text-[17px] leading-relaxed">{p.description}</p>}
          <ul className="mt-8 divide-y divide-line border-y border-line text-[15px]">
            <li className="py-3">Pay in cash when it arrives</li>
            <li className="py-3">{s.shipping_fee ? `Delivery ${money(s.shipping_fee, s.currency)}${s.free_shipping_over ? `, free from ${money(s.free_shipping_over, s.currency)}` : ""}` : "Free delivery"}</li>
          </ul>
        </div>
      </div>
      {more.length > 0 && <section className="pt-20"><h2 className="wide mb-7 text-3xl">{p.category ? `More ${p.category.toLowerCase()}` : "More to see"}</h2><Grid products={more} currency={s.currency} /></section>}
    </div>
  );
}
