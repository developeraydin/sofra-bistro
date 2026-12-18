"use client";

import { useCart } from "@/lib/cart";

// Knopf auf der Speisekarte: zuerst "+", danach Mengenwähler.
export default function AddToCart({ id, name, labels }: { id: string; name: string; labels: { add: string; fewer: string; more: string } }) {
  const cart = useCart();
  const qty = cart.qtyOf(id);
  if (qty === 0) {
    return (
      <button type="button" className="add-btn" aria-label={`${name}: ${labels.add}`} onClick={() => cart.add(id)}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
      </button>
    );
  }
  return (
    <div className="qty" role="group" aria-label={name}>
      <button type="button" aria-label={`${name}: ${labels.fewer}`} onClick={() => cart.setQty(id, qty - 1)}>−</button>
      <output aria-live="polite">{qty}</output>
      <button type="button" aria-label={`${name}: ${labels.more}`} onClick={() => cart.setQty(id, qty + 1)}>+</button>
    </div>
  );
}
