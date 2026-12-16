import type { Metadata } from "next";
import { CategoryRow } from "@/components/admin/forms";
import { Heading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/store";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await getCategories();
  return (
    <>
      <Heading title="Categories" />
      <p className="mb-5 max-w-prose text-muted">These make up the store’s menu. A category shows there once it has a product on sale.</p>
      <ul className="divide-y divide-line rounded border border-line bg-white">{categories.map((c) => <CategoryRow key={c.id} category={c} />)}<CategoryRow /></ul>
    </>
  );
}
