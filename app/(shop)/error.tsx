"use client";

export default function ShopError() {
  return <div className="mx-auto grid max-w-xl justify-items-start gap-4 px-6 py-24"><h1 className="wide text-4xl">This page could not load.</h1><p className="text-muted">The problem is on our side. Try again in a moment.</p><button type="button" onClick={() => location.reload()} className="btn">Try again</button></div>;
}
