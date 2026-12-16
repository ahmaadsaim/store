"use client";

import { ImagePlus, Plus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import type { Product } from "@/lib/store";
import { Field, Panel, Result, useSave } from "./forms";

type Row = { key: number; size: string; stock: string };

export function ProductForm({ product, categories, currency, added }: { product?: Product; categories: { id: string; name: string }[]; currency: string; added?: boolean }) {
  const { state, pending, onSubmit } = useSave(saveProduct);
  const [rows, setRows] = useState<Row[]>(() => (product?.sizes ?? ["S", "M", "L", "XL"].map((size) => ({ size, stock: 0 }))).map((s, key) => ({ key, size: s.size, stock: String(s.stock) })));
  const nextKey = useRef(100);
  const set = (key: number, change: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));
  return (
    <form onSubmit={onSubmit} className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <div className="grid gap-5">
        <Panel title="Details">
          <Field label="Name" htmlFor="name"><input id="name" name="name" defaultValue={product?.name} maxLength={120} required className="field" /></Field>
          <Field label="Colour" htmlFor="color"><input id="color" name="color" defaultValue={product?.color} maxLength={40} className="field" /></Field>
          <Field label="Description" htmlFor="description" hint="Say what it is made of, how it fits and how to wash it."><textarea id="description" name="description" defaultValue={product?.description} rows={5} maxLength={3000} className="field" /></Field>
        </Panel>
        <Photos key={product?.images.join()} images={product?.images ?? []} />
        <Panel title="Sizes and stock">
          <ul className="grid gap-2">{rows.map((r) => (
            <li key={r.key} className="flex gap-2">
              <input name="size" aria-label="Size" value={r.size} onChange={(e) => set(r.key, { size: e.target.value })} maxLength={20} placeholder="Size" className="field" />
              <input name="stock" aria-label={`Stock for size ${r.size}`} value={r.stock} onChange={(e) => set(r.key, { stock: e.target.value })} type="number" min={0} step={1} inputMode="numeric" className="field" />
              <button type="button" aria-label={`Remove size ${r.size}`} onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))} className="grid size-[46px] shrink-0 place-items-center rounded hover:bg-paper"><X size={18} /></button>
            </li>))}</ul>
          <button type="button" onClick={() => setRows((all) => [...all, { key: nextKey.current++, size: "", stock: "0" }])} className="btn btn-line justify-self-start"><Plus size={17} />Add a size</button>
        </Panel>
      </div>
      <div className="grid gap-5 lg:sticky lg:top-6">
        <Panel title="Price">
          <Field label={`Price (${currency})`} htmlFor="price"><input id="price" name="price" inputMode="decimal" defaultValue={product ? product.price / 100 : ""} required className="field" /></Field>
          <Field label={`Old price (${currency})`} htmlFor="compare_at" hint="Only for a sale: shown crossed out beside the price."><input id="compare_at" name="compare_at" inputMode="decimal" defaultValue={product?.compare_at ? product.compare_at / 100 : ""} className="field" /></Field>
        </Panel>
        <Panel title="Where it shows">
          <Field label="Category" htmlFor="category"><select id="category" name="category" defaultValue={product?.category_id ?? ""} className="field"><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <label className="flex items-center gap-3 py-1"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="size-5 accent-pine" />Show in the store</label>
          <label className="flex items-center gap-3 py-1"><input type="checkbox" name="featured" defaultChecked={product?.featured} className="size-5 accent-pine" />Show on the home page</label>
        </Panel>
        <div className="grid gap-3"><button disabled={pending} className="btn w-full">{pending ? "Saving…" : product ? "Save changes" : "Add product"}</button><Result state={state.error || state.saved ? state : added ? { saved: 1 } : {}} saved={state.saved ? "Saved." : "Product added."} /></div>
      </div>
    </form>
  );
}

function Photos({ images }: { images: string[] }) {
  const [kept, setKept] = useState(images), [fresh, setFresh] = useState<{ file: File; url: string }[]>([]), input = useRef<HTMLInputElement>(null);
  // The real file input always holds exactly the new pictures on screen.
  useEffect(() => {
    if (!input.current) return;
    const list = new DataTransfer();
    fresh.forEach((f) => list.items.add(f.file));
    input.current.files = list.files;
  }, [fresh]);
  const add = (files: FileList | null) => { const next = [...(files ?? [])].filter((f) => f.type.startsWith("image/")).map((file) => ({ file, url: URL.createObjectURL(file) })); if (next.length) setFresh((all) => [...all, ...next]); };
  const remove = "absolute right-1 top-1 grid size-9 place-items-center rounded-full bg-white shadow";
  return (
    <Panel title="Pictures">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {kept.map((src, i) => (
          <div key={src} className="relative aspect-[4/5] overflow-hidden rounded bg-paper"><input type="hidden" name="keep" value={src} /><Image src={src} alt={`Picture ${i + 1}`} fill sizes="160px" className="object-cover" /><button type="button" aria-label={`Remove picture ${i + 1}`} onClick={() => setKept(kept.filter((k) => k !== src))} className={remove}><X size={16} /></button>
            {i === 0 ? <span className="absolute bottom-1 left-1 rounded-sm bg-white px-2 py-0.5 text-xs font-semibold">Main</span> : <button type="button" onClick={() => setKept([src, ...kept.filter((k) => k !== src)])} className="absolute bottom-1 left-1 rounded-sm bg-white px-2 py-1 text-xs underline">Make main</button>}</div>))}
        {/* eslint-disable-next-line @next/next/no-img-element -- a preview of a file that is not uploaded yet */}
        {fresh.map((f, i) => <div key={f.url} className="relative aspect-[4/5] overflow-hidden rounded bg-paper"><img src={f.url} alt={`New picture ${i + 1}`} className="size-full object-cover" /><button type="button" aria-label={`Remove new picture ${i + 1}`} onClick={() => { URL.revokeObjectURL(f.url); setFresh(fresh.filter((x) => x !== f)); }} className={remove}><X size={16} /></button></div>)}
        <label className="grid aspect-[4/5] place-content-center justify-items-center gap-2 rounded border border-dashed border-[#9aa8a2] p-2 text-center text-sm hover:bg-paper has-focus-visible:outline-3 has-focus-visible:outline-accent"><ImagePlus size={22} />Add pictures<input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>
        <input ref={input} type="file" name="photos" multiple hidden tabIndex={-1} aria-hidden />
      </div>
      <p className="text-sm text-muted">Up to 8 pictures, 8 MB each. Upright photos look best.</p>
    </Panel>
  );
}
