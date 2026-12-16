"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [shown, setShown] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#e3e9e5]">
        {images[shown] ? <Image key={images[shown]} src={images[shown]} alt={name} fill preload={shown === 0} sizes="(min-width:768px) 55vw, 100vw" className="object-cover" /> : <p className="grid h-full place-content-center text-muted">No picture yet</p>}
      </div>
      {images.length > 1 && <ul className="mt-3 flex flex-wrap gap-2">{images.map((src, i) => <li key={src}><button type="button" aria-label={`Picture ${i + 1} of ${images.length}`} aria-pressed={i === shown} onClick={() => setShown(i)} className={`relative block h-24 w-[76px] overflow-hidden rounded-sm border-2 ${i === shown ? "border-pine" : "border-transparent"}`}><Image src={src} alt="" fill sizes="76px" className="object-cover" /></button></li>)}</ul>}
    </div>
  );
}
