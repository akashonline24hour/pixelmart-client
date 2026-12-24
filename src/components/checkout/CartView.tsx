"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { notifyCartChanged } from "@/lib/cart-events";
import type { CartData } from "@/types/cart";
import LineItem from "@/components/checkout/LineItem";
import OrderSummary from "@/components/checkout/OrderSummary";

export default function CartView() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    apiFetch<CartData>("/cart")
      .then((data) => {
        if (cancelled) return;
        setCart(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError ? err.message : "Could not load your cart",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function remove(productId: string) {
    setRemoving(productId);
    try {
      await apiFetch(`/cart/${productId}`, { method: "DELETE" });
      toast.success("Removed from your cart");
      notifyCartChanged();
      setReloadKey((value) => value + 1);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not remove the item",
      );
    } finally {
      setRemoving(null);
    }
  }

  if (error && !cart) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load your cart</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setError("");
              setReloadKey((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!cart) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="skeleton h-32 w-full" />
          <div className="skeleton h-32 w-full" />
        </div>
        <div className="skeleton h-56 w-full" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShoppingCart size={28} />
          </span>
          <h2 className="text-lg font-bold">Your cart is empty</h2>
          <p className="text-sm text-base-content/70">
            Find a template, a UI kit or some source code and add it here.
          </p>
          <Link href="/explore" className="btn btn-primary btn-sm">
            Explore products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
      <div className="space-y-4">
        {cart.items.map((item) => (
          <LineItem
            key={item.productId}
            item={item}
            action={
              <button
                type="button"
                className="btn btn-ghost btn-xs text-error"
                disabled={removing === item.productId}
                onClick={() => remove(item.productId)}
                aria-label={`Remove ${item.name}`}
              >
                {removing === item.productId ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <>
                    <Trash2 size={14} /> Remove
                  </>
                )}
              </button>
            }
          />
        ))}
      </div>

      <OrderSummary
        count={cart.count}
        subtotal={cart.subtotal}
        discount={cart.discount}
        total={cart.total}
      >
        <Link href="/checkout" className="btn btn-primary btn-block">
          Proceed to checkout
        </Link>
        <Link href="/explore" className="btn btn-ghost btn-sm btn-block">
          Continue shopping
        </Link>
      </OrderSummary>
    </div>
  );
}
