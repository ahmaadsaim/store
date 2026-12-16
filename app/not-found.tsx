import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-start gap-5 px-6">
      <h1 className="wide text-4xl sm:text-5xl">This page isn’t here.</h1>
      <p className="text-muted">It may have moved, or the item is no longer sold.</p>
      <Link href="/shop" className="btn">See all clothes</Link>
    </main>
  );
}
