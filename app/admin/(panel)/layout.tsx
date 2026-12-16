import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/store";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const s = await getSettings();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="bg-pine text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
        <div className="flex items-center justify-between px-4 py-3 lg:block lg:px-3 lg:pb-5"><p className="wide truncate py-1 text-xl">{s.name}</p><div className="flex gap-4 text-sm lg:hidden"><Link href="/" className="py-2 underline">View store</Link><form action={signOut}><button className="py-2 underline">Sign out</button></form></div></div>
        <AdminNav />
        <div className="mt-auto hidden gap-1 text-[15px] lg:grid"><Link href="/" className="rounded px-3 py-2.5 hover:bg-white/10">View store</Link><form action={signOut}><button className="w-full rounded px-3 py-2.5 text-left hover:bg-white/10">Sign out</button></form></div>
      </aside>
      <main className="min-w-0 px-4 py-7 sm:px-8 lg:py-10"><div className="mx-auto max-w-[1080px]">{children}</div></main>
    </div>
  );
}
