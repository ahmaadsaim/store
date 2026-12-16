"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter(), path = usePathname(), params = useSearchParams();
  return (
    <label className="flex shrink-0 items-center gap-2 text-[15px]">Sort by
      <select value={value} onChange={(e) => { const next = new URLSearchParams(params); next.set("sort", e.target.value); router.replace(`${path}?${next}`, { scroll: false }); }} className="h-11 rounded border border-line bg-white px-3">
        <option value="new">Newest</option><option value="low">Lowest price</option><option value="high">Highest price</option>
      </select>
    </label>
  );
}
