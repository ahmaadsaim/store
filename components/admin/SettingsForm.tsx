"use client";

import { useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { CURRENCIES, inkOn } from "@/lib/format";
import type { Settings } from "@/lib/store";
import { Field, Panel, Result, useSave } from "./forms";

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const { state, pending, onSubmit } = useSave(saveSettings), [accent, setAccent] = useState(s.accent);
  const text = (name: keyof Settings, label: string, max: number, hint?: string, type = "text") => <Field label={label} htmlFor={name} hint={hint}><input id={name} name={name} type={type} defaultValue={String(s[name])} maxLength={max} required={name === "name"} className="field" /></Field>;
  const price = (name: "shipping_fee" | "free_shipping_over", label: string, hint: string) => <Field label={label} htmlFor={name} hint={hint}><input id={name} name={name} inputMode="decimal" defaultValue={s[name] / 100} className="field" /></Field>;
  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <Panel title="Name and logo">
        {text("name", "Store name", 60, "Shown at the top of the store, in browser tabs and in search results.")}
        <Picture key={`l${s.logo}`} name="logo" label="Logo" current={s.logo} hint="Replaces the name at the top of the store. A wide PNG with a clear background works best." contain />
        <Field label="Accent colour" htmlFor="accent" hint="Used for the main buttons, the top line and sale labels."><div className="flex items-center gap-3"><input id="accent" name="accent" type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-12 w-16 rounded border border-line bg-white p-1" /><span className="rounded px-4 py-2.5 font-semibold" style={{ background: accent, color: inkOn(accent) }}>Add to bag</span></div></Field>
      </Panel>
      <Panel title="Home page">
        {text("announcement", "Line at the very top", 140, "Leave empty to hide it.")}
        {text("hero_title", "Headline", 90)}
        {text("hero_text", "Text under the headline", 240)}
        <Picture key={`h${s.hero_image}`} name="hero_image" label="Large picture" current={s.hero_image} hint="Upright or square photos fit best." />
      </Panel>
      <Panel title="Delivery and money">
        <Field label="Currency" htmlFor="currency" hint="Changes the sign shown, not the amounts. Past orders keep the old one."><select id="currency" name="currency" defaultValue={s.currency} className="field">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        {price("shipping_fee", "Delivery price", "Enter 0 for free delivery.")}
        {price("free_shipping_over", "Free delivery from", "Orders of this much or more are delivered free. Enter 0 to switch this off.")}
      </Panel>
      <Panel title="Contact and about">
        <Field label="About the store" htmlFor="about"><textarea id="about" name="about" defaultValue={s.about} maxLength={400} rows={3} className="field" /></Field>
        {text("phone", "Phone", 30, undefined, "tel")}{text("email", "Email", 200, undefined, "email")}
        <Field label="Address" htmlFor="address"><textarea id="address" name="address" defaultValue={s.address} maxLength={300} rows={2} className="field" /></Field>
        {text("instagram", "Instagram name", 60)}
      </Panel>
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-paper px-4 py-4"><button disabled={pending} className="btn">{pending ? "Saving…" : "Save settings"}</button><Result state={state} saved="Saved. The store is updated." /></div>
    </form>
  );
}

function Picture({ name, label, hint, current, contain = false }: { name: string; label: string; hint: string; current: string; contain?: boolean }) {
  const [preview, setPreview] = useState(""), [removed, setRemoved] = useState(false), shown = preview || (removed ? "" : current);
  return (
    <Field label={label} htmlFor={name} hint={hint}>
      {/* eslint-disable-next-line @next/next/no-img-element -- may be a file that is not uploaded yet */}
      {shown && <img src={shown} alt={`${label} now`} className={`mb-3 h-28 rounded border border-line bg-paper ${contain ? "max-w-full object-contain p-3" : "w-44 object-cover"}`} />}
      <input id={name} name={name} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (preview) URL.revokeObjectURL(preview); setPreview(f ? URL.createObjectURL(f) : ""); }} className="field file:mr-3 file:rounded file:border-0 file:bg-paper file:px-3 file:py-1.5 file:font-medium" />
      {current && <label className="mt-2 flex items-center gap-2.5 py-1"><input type="checkbox" name={`${name}_remove`} checked={removed} onChange={(e) => setRemoved(e.target.checked)} className="size-5 accent-pine" />Remove the current picture</label>}
    </Field>
  );
}
