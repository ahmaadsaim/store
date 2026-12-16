import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";

export const metadata: Metadata = { title: "Check out", robots: { index: false } };

export default function CheckoutPage() {
  return <div className="mx-auto max-w-[1100px] px-4 pt-10 sm:px-8"><h1 className="wide mb-8 text-4xl sm:text-5xl">Check out</h1><CheckoutForm /></div>;
}
