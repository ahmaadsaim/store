import { Search } from "lucide-react";
import Link from "next/link";
import { Bag } from "@/components/shop/Bag";
import { Logo } from "@/components/shop/Logo";
import { Menu } from "@/components/shop/Menu";
import { getCategories, getSettings } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [s, all] = await Promise.all([getSettings(), getCategories()]);
  const links = [{ href: "/shop", label: "All clothes" }, ...all.filter((c) => c.products > 0).map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name })), { href: "/shop?sale=1", label: "Sale" }];
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:p-3">Skip to the clothes</a>
      {s.announcement && <p className="bg-accent px-4 py-2 text-center text-sm font-medium text-accent-ink">{s.announcement}</p>}
      <header className="sticky top-0 z-30 border-b border-line bg-paper">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-8">
          <Menu links={links} />
          <Link href="/" aria-label={`${s.name}, home`}><Logo name={s.name} logo={s.logo} /></Link>
          <nav aria-label="Categories" className="hidden gap-5 text-[15px] lg:flex">{links.slice(0, 8).map((l) => <Link key={l.href} href={l.href} className="whitespace-nowrap py-2 decoration-accent decoration-2 underline-offset-8 hover:underline">{l.label}</Link>)}</nav>
          <div className="ml-auto flex items-center gap-1">
            <form action="/shop" role="search" className="relative hidden xl:block">
              <label htmlFor="search" className="sr-only">Search clothes</label>
              <Search size={17} className="pointer-events-none absolute left-3 top-3 text-muted" />
              <input id="search" name="q" type="search" placeholder="Search" className="h-10 w-44 rounded border border-line bg-white pl-9 pr-3" />
            </form>
            <Bag />
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="mt-20 bg-pine text-[#dfeae5]">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[2fr_1fr_1fr]">
          <div><p className="wide text-3xl text-white">{s.name}</p>{s.about && <p className="mt-4 max-w-sm leading-relaxed">{s.about}</p>}</div>
          <nav aria-label="Shop"><h2 className="font-semibold text-white">Shop</h2><ul className="mt-3">{links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1.5 hover:underline">{l.label}</Link></li>)}</ul></nav>
          {(s.email || s.phone || s.address || s.instagram) && (
            <div><h2 className="font-semibold text-white">Contact</h2>
              <ul className="mt-3 break-words">
                {s.phone && <li><a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="inline-block py-1.5 hover:underline">{s.phone}</a></li>}
                {s.email && <li><a href={`mailto:${s.email}`} className="inline-block py-1.5 hover:underline">{s.email}</a></li>}
                {s.instagram && <li><a href={`https://www.instagram.com/${s.instagram}/`} rel="noreferrer" className="inline-block py-1.5 hover:underline">Instagram</a></li>}
                {s.address && <li className="whitespace-pre-line py-1.5">{s.address}</li>}
              </ul></div>
          )}
        </div>
      </footer>
    </div>
  );
}
