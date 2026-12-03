"use client";

import { useSyncExternalStore } from "react";
import { CART_KEY, addLine, parseCart, removeLines, setQuantity, type CartLine } from "./cart";

const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: CartLine[] = EMPTY;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null; // storage disabled (privacy mode): the cart lives for this page only
  }
}

/** Same array for the same stored text, as useSyncExternalStore requires. */
function read(): CartLine[] {
  const raw = storage()?.getItem(CART_KEY) ?? null;
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseCart(raw);
  }
  return cached;
}

function write(lines: CartLine[]) {
  const text = JSON.stringify(lines);
  try {
    storage()?.setItem(CART_KEY, text);
  } catch {
    // quota exceeded: keep the in-memory copy below
  }
  cachedRaw = storage()?.getItem(CART_KEY) ?? text;
  cached = lines;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Other tabs change the cart through the storage event.
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const noop = () => () => {};

/** False during server rendering and hydration, so pages can tell "loading" from "empty cart". */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    lines,
    add: (line: CartLine) => write(addLine(read(), line)),
    setQuantity: (variantId: string, quantity: number) => write(setQuantity(read(), variantId, quantity)),
    remove: (variantIds: string[]) => write(removeLines(read(), variantIds)),
    replace: (next: CartLine[]) => write(next),
  };
}
