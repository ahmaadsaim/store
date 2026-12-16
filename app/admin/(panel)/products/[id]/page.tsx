import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteProduct } from "@/components/admin/forms";
import { ProductForm } from "@/components/admin/ProductForm";
import { Heading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/format";
import { getAnyProduct, getCategories, getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Product" };

/** /admin/products/new adds one; any other id edits it. */
export default async function ProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ added?: string }> }) {
  await requireAdmin();
  const { id } = await params, adding = id === "new", product = isUuid(id) ? await getAnyProduct(id) : null;
  if (!adding && !product) notFound();
  const [s, categories, { added }] = await Promise.all([getSettings(), getCategories(), searchParams]);
  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-block py-2 text-muted underline underline-offset-4">All products</Link>
      <Heading title={product?.name ?? "Add a product"}>{product?.active && <Link href={`/product/${product.slug}`} className="btn btn-line">View in store</Link>}</Heading>
      <ProductForm key={id} product={product ?? undefined} categories={categories} currency={s.currency} added={Boolean(added)} />
      {product && <div className="mt-8"><DeleteProduct id={product.id} name={product.name} /></div>}
    </>
  );
}
