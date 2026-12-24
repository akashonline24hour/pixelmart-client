"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { onCartChanged } from "@/lib/cart-events";

// The number of items in the buyer's cart. It refreshes whenever the cart changes.
export function useCartCount(enabled: boolean): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    const load = () => {
      apiFetch<{ count: number }>("/cart/count")
        .then((data) => {
          if (!cancelled) setCount(data.count);
        })
        .catch(() => {});
    };

    load();
    const stopListening = onCartChanged(load);

    return () => {
      cancelled = true;
      stopListening();
    };
  }, [enabled]);

  return enabled ? count : 0;
}
