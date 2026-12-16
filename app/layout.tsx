import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { inkOn } from "@/lib/format";
import { getSettings } from "@/lib/store";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

// The name, colours, prices and stock come from the database, so pages are made on each visit.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: { default: s.name, template: `%s | ${s.name}` }, description: s.about || s.hero_text, icons: s.logo ? { icon: s.logo } : undefined };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { accent } = await getSettings();
  return (
    <html lang="en" className={`${archivo.variable} antialiased`} style={{ "--accent": accent, "--accent-ink": inkOn(accent) } as CSSProperties}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
