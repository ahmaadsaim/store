"use client";

import { LayoutDashboard, Package, Settings, Shirt, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/admin", "Overview", LayoutDashboard], ["/admin/orders", "Orders", Package], ["/admin/products", "Products", Shirt], ["/admin/categories", "Categories", Tags], ["/admin/settings", "Store settings", Settings]] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-2 lg:grid lg:p-0">
      {LINKS.map(([href, label, Icon]) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex items-center gap-2.5 whitespace-nowrap rounded px-3 py-2.5 text-[15px] ${on ? "bg-white font-semibold text-pine" : "hover:bg-white/10"}`}><Icon size={18} />{label}</Link>;
      })}
    </nav>
  );
}
