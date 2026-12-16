import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Heading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Store settings" };

export default async function SettingsPage() {
  await requireAdmin();
  return <><Heading title="Store settings" /><SettingsForm settings={await getSettings()} /></>;
}
