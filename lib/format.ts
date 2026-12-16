export const CURRENCIES = ["PKR", "INR", "USD", "EUR", "GBP", "AED", "SAR"] as const;

/** Money is kept in the smallest unit; whole amounts are shown without decimals. */
export function money(amount: number, currency: string) {
  const text = (amount / 100).toLocaleString("en-US", { minimumFractionDigits: amount % 100 ? 2 : 0, maximumFractionDigits: 2 });
  const sign = { PKR: "Rs. ", INR: "₹", USD: "$", EUR: "€", GBP: "£" }[currency] ?? `${currency} `;
  return sign + text;
}

export const slugify = (text: string) =>
  text.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export const isUuid = (text: unknown): text is string => typeof text === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(text);

/** Black or white, whichever reads better on the given #rrggbb colour. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#101a18" : "#ffffff";
}

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
