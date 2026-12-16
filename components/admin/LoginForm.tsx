"use client";

import { useActionState, useState } from "react";
import { signIn } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, {}), [email, setEmail] = useState("");
  return (
    <form action={action} className="grid gap-4">
      <div><label htmlFor="email" className="mb-1.5 block font-medium">Email</label><input id="email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required className="field" /></div>
      <div><label htmlFor="password" className="mb-1.5 block font-medium">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className="field" /></div>
      {state.error && <p role="alert" className="rounded bg-[#fbe4e1] p-3 text-sm font-medium text-[#8c1d18]">{state.error}</p>}
      <button disabled={pending} className="btn mt-1 w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
