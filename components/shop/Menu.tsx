"use client";

import { Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

export function Menu({ links }: { links: { href: string; label: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null), close = () => dialog.current?.close();
  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Open menu" onClick={() => dialog.current?.showModal()} className="-ml-2.5 grid size-11 place-items-center rounded hover:bg-black/5"><MenuIcon size={22} /></button>
      <dialog ref={dialog} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()} className="drawer drawer-left">
        <div className="h-full p-5">
          <button type="button" aria-label="Close menu" onClick={close} className="-ml-2.5 grid size-11 place-items-center rounded hover:bg-paper"><X size={22} /></button>
          <form action="/shop" className="mt-4"><label className="sr-only" htmlFor="menu-search">Search clothes</label><input id="menu-search" name="q" type="search" placeholder="Search clothes" className="field" /></form>
          <nav className="mt-4 grid">{links.map((l) => <Link key={l.href} href={l.href} onClick={close} className="wide border-b border-line py-4 text-xl">{l.label}</Link>)}</nav>
        </div>
      </dialog>
    </div>
  );
}
