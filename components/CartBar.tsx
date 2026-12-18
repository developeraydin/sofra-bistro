"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { cartTotalCents, formatChf } from "@/lib/ordering";

// Erscheint auf der Speisekarte, sobald etwas im Warenkorb liegt.
export default function CartBar({ lang, labels }: { lang: string; labels: { cart: string; items: string; toOrder: string } }) {
  const { lines, count } = useCart();
  if (count === 0) return null;
  return (
    <div className="cart-bar" role="region" aria-label={labels.cart}>
      <div>
        <div className="faint" style={{ fontSize: 13 }}>{labels.cart} · {labels.items.replace("{n}", String(count))}</div>
        <div style={{ fontSize: 18, fontWeight: 600 }}>{formatChf(cartTotalCents(lines))}</div>
      </div>
      <Link href={`/${lang}/bestellen`} className="btn btn-gold">{labels.toOrder}</Link>
    </div>
  );
}
