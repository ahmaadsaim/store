import Image from "next/image";
import Link from "next/link";
import { Grid } from "@/components/shop/ProductCard";
import { query } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings, listProducts } from "@/lib/store";

type Tile = { name: string; slug: string; image: string };

export default async function HomePage() {
  const [s, featured, latest, tiles] = await Promise.all([
    getSettings(), listProducts({ featured: true, limit: 8 }), listProducts({ limit: 8 }),
    query<Tile>(`SELECT DISTINCT ON (c.position, c.name) c.name, c.slug, p.images[1] AS image FROM categories c
      JOIN products p ON p.category_id = c.id AND p.active AND p.images[1] IS NOT NULL ORDER BY c.position, c.name, p.featured DESC, p.created_at DESC LIMIT 6`),
  ]);
  const products = featured.length ? featured : latest;
  return (
    <>
      <section className="bg-pine text-white">
        <div className="mx-auto grid max-w-[1400px] md:min-h-[600px] md:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col justify-end px-4 pb-10 pt-12 sm:px-8 md:py-16">
            <h1 className="wide text-[clamp(2.5rem,6.2vw,5.6rem)]">{s.hero_title}</h1>
            {s.hero_text && <p className="mt-6 max-w-md text-lg leading-relaxed text-[#d5e4de]">{s.hero_text}</p>}
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-accent">See all clothes</Link><Link href="/shop?sale=1" className="btn border border-white/50 bg-transparent hover:bg-white/10">Shop the sale</Link></div>
          </div>
          {s.hero_image && <div className="relative min-h-[340px]"><Image src={s.hero_image} alt="" fill preload sizes="(min-width:768px) 50vw, 100vw" className="object-cover" /></div>}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-8">
        <div className="mb-7 flex items-end justify-between gap-4"><h2 className="wide text-3xl sm:text-4xl">{featured.length ? "Picked for this season" : "New in"}</h2><Link href="/shop" className="shrink-0 py-2 font-medium underline decoration-accent decoration-2 underline-offset-8">See all</Link></div>
        {products.length ? <Grid products={products} currency={s.currency} /> : <p className="text-lg text-muted">The first clothes are on their way. Come back soon.</p>}
      </section>

      {tiles.length > 1 && (
        <section className="mx-auto max-w-[1400px] px-4 pt-20 sm:px-8">
          <h2 className="wide mb-7 text-3xl sm:text-4xl">Start with what you need</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {tiles.map((t) => (
              <li key={t.slug}><Link href={`/shop?category=${t.slug}`} className="group flex h-full flex-col overflow-hidden rounded-sm bg-white">
                <div className="relative aspect-square overflow-hidden sm:aspect-[3/2]"><Image src={t.image} alt="" fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover object-[50%_30%] transition-transform duration-500 group-hover:scale-[1.03]" /></div>
                <span className="wide px-3 py-4 text-base sm:px-5 sm:text-xl">{t.name}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto mt-20 max-w-[1400px] px-4 sm:px-8">
        <dl className="grid gap-8 border-y border-line py-10 md:grid-cols-3">
          <div><dt className="text-lg font-semibold">Pay when it arrives</dt><dd className="mt-1 text-muted">Give the courier cash at your door. No card needed.</dd></div>
          <div><dt className="text-lg font-semibold">Delivery {s.shipping_fee ? `for ${money(s.shipping_fee, s.currency)}` : "is free"}</dt><dd className="mt-1 text-muted">{s.shipping_fee && s.free_shipping_over ? `Free when you spend ${money(s.free_shipping_over, s.currency)} or more.` : "You see the full total before you order."}</dd></div>
          <div><dt className="text-lg font-semibold">Follow your order</dt><dd className="mt-1 text-muted">Every order gets its own page that shows where it is.</dd></div>
        </dl>
      </section>
    </>
  );
}
