"use client";

import { useActionState, useState, useTransition, type ReactNode } from "react";
import { deleteCategory, deleteProduct, saveCategory, setOrderStatus, type FormState } from "@/app/admin/actions";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/format";

/** The line beside a save button: what went wrong, or that it worked. */
export function Result({ state, saved = "Saved." }: { state: FormState; saved?: string }) {
  return <p role="status" className={`text-[15px] font-medium ${state.error ? "text-[#b3261e]" : "text-[#0f5c36]"}`}>{state.error ?? (state.saved ? saved : "")}</p>;
}

/** Submits without React's automatic reset, so an error never wipes what was typed. */
export function useSave(save: (state: FormState, form: FormData) => Promise<FormState>) {
  const [state, setState] = useState<FormState>({}), [pending, start] = useTransition();
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const size = [...form.values()].reduce((n, v) => n + (v instanceof File ? v.size : 0), 0);
    if (size > 38 * 1024 * 1024) return setState({ error: "Those pictures are too big to send together. Add fewer at a time." });
    start(async () => {
      try { const next = await save({}, form); if (next) setState(next); }
      catch (error) { if (error && typeof error === "object" && "digest" in error && String(error.digest).startsWith("NEXT_")) throw error; setState({ error: "The connection dropped, so this was not saved. Try again." }); }
    });
  };
  return { state, pending, onSubmit };
}

export const Field = ({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor: string }) => (
  <div><label htmlFor={htmlFor} className="mb-1.5 block font-medium">{label}</label>{children}{hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}</div>
);
export const Panel = ({ title, children }: { title: string; children: ReactNode }) => <section className="rounded border border-line bg-white p-5"><h2 className="mb-4 text-lg font-semibold">{title}</h2><div className="grid gap-4">{children}</div></section>;

export function StatusForm({ id, status }: { id: string; status: OrderStatus }) {
  const [state, action, pending] = useActionState(setOrderStatus, {});
  const choices = ORDER_STATUSES.filter((s) => s !== status);
  if (status === "cancelled") return <p className="text-muted">This order is cancelled and its items are back in stock.</p>;
  return (
    <form action={action} onSubmit={(e) => { const next = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value; if (next === "cancelled" && !confirm("Cancel this order? Its items go back into stock, and it can't be reopened.")) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-2">{choices.map((s) => <button key={s} name="status" value={s} disabled={pending} className={`btn btn-line ${s === "cancelled" ? "text-[#b3261e]" : ""}`}>{s === "cancelled" ? "Cancel order" : `Mark as ${s}`}</button>)}</div>
      <div className="mt-3"><Result state={state} saved="Status changed." /></div>
    </form>
  );
}

export function DeleteProduct({ id, name }: { id: string; name: string }) {
  return <form action={deleteProduct} onSubmit={(e) => { if (!confirm(`Delete ${name}? This can't be undone. Past orders keep their details.`)) e.preventDefault(); }}><input type="hidden" name="id" value={id} /><button className="min-h-11 font-medium text-[#b3261e] underline underline-offset-4">Delete this product</button></form>;
}

export function CategoryRow({ category }: { category?: { id: string; name: string; products: number } }) {
  const [state, action, pending] = useActionState(saveCategory, {}), id = category?.id ?? "new";
  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-2">
        <form action={action} key={`${category?.name}${state.saved}`} className="flex min-w-0 flex-1 gap-2">
          <input type="hidden" name="id" value={category?.id ?? ""} /><label htmlFor={`category-${id}`} className="sr-only">{category ? `Name of ${category.name}` : "New category"}</label>
          <input id={`category-${id}`} name="name" defaultValue={category?.name} placeholder="New category" maxLength={40} required className="field min-w-0" />
          <button disabled={pending} className={`btn shrink-0 ${category ? "btn-line" : ""}`}>{category ? "Rename" : "Add"}</button>
        </form>
        {category && <form action={deleteCategory} onSubmit={(e) => { if (!confirm(`Delete ${category.name}? Its products stay in the store without a category.`)) e.preventDefault(); }}><input type="hidden" name="id" value={category.id} /><button className="min-h-11 px-3 font-medium text-[#b3261e] underline underline-offset-4">Delete</button></form>}
      </div>
      <div className="mt-1.5 flex gap-3 text-sm text-muted">{category && <span>{category.products} on sale in the store</span>}<Result state={state} /></div>
    </li>
  );
}
