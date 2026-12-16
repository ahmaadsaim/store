import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/shop/Logo";
import { isAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const s = await getSettings();
  return (
    <main className="grid min-h-dvh place-items-center bg-pine p-4">
      <div className="w-full max-w-sm rounded-md bg-white p-7">
        <Logo name={s.name} logo={s.logo} className="max-w-full" />
        <h1 className="mb-6 mt-5 text-lg text-muted">Sign in to manage the store</h1>
        <LoginForm />
      </div>
    </main>
  );
}
