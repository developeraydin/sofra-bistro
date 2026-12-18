"use client";

import { useSyncExternalStore } from "react";
import { dishById, MAX_QTY_PER_ITEM, type CartLine } from "./ordering";

// Warenkorb im Browser (localStorage). Bleibt erhalten, wenn man die Seite wechselt oder neu lädt.
const KEY = "sofra_cart_v1";
const EVENT = "sofra-cart";
const EMPTY: CartLine[] = [];
let cache: { raw: string | null; lines: CartLine[] } = { raw: null, lines: EMPTY };

function read(): CartLine[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* privater Modus */ }
  if (raw === cache.raw) return cache.lines;
  let lines: CartLine[] = EMPTY;
  try {
    const parsed = JSON.parse(raw ?? "[]");
    if (Array.isArray(parsed)) lines = parsed.filter((l) => l && dishById(l.id) && Number.isInteger(l.qty) && l.qty > 0);
  } catch { lines = EMPTY; }
  cache = { raw, lines };
  return lines;
}

function write(lines: CartLine[]) {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignorieren */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}

export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const setQty = (id: string, qty: number) => {
    const q = Math.max(0, Math.min(MAX_QTY_PER_ITEM, qty));
    const cur = read();
    const next = cur.some((l) => l.id === id) ? cur.map((l) => (l.id === id ? { id, qty: q } : l)) : [...cur, { id, qty: q }];
    write(next.filter((l) => l.qty > 0));
  };
  return {
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    qtyOf: (id: string) => lines.find((l) => l.id === id)?.qty ?? 0,
    add: (id: string) => setQty(id, (read().find((l) => l.id === id)?.qty ?? 0) + 1),
    setQty,
    clear: () => write([]),
  };
}
