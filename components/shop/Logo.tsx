import Image from "next/image";

/** The uploaded logo, or the store's name until there is one. */
export function Logo({ name, logo, className = "" }: { name: string; logo: string; className?: string }) {
  return logo ? <Image src={logo} alt={name} width={320} height={80} unoptimized className={`h-9 w-auto max-w-[200px] object-contain ${className}`} /> : <span className={`wide block max-w-[46vw] truncate py-1 text-2xl ${className}`}>{name}</span>;
}
