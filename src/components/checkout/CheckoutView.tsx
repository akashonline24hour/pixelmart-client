"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock, SearchX, TriangleAlert } from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import type { CartData } from "@/types/cart";
import type { Product } from "@/types/product";
import LineItem from "@/components/checkout/LineItem";
import OrderSummary from "@/components/checkout/OrderSummary";
import { formatPrice } from "@/lib/format";

// "Buy now" builds a one-item order from the product
function fromProduct(product: Product): CartData {
  const finalPrice = product.discountPrice ?? product.price;
  return {
    items: [
      {
        productId: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        category: product.category,
        sellerName: product.sellerName,
        fileType: product.fileType,
        price: product.price,
        discountPrice: product.discountPrice,
        finalPrice,
      },
    ],
    count: 1,
    subtotal: product.price,
    discount: Math.round((product.price - finalPrice) * 100) / 100,
    total: finalPrice,
  };
}

export default function CheckoutView({ productId }: { productId?: string }) {
  const [data, setData] = useState<CartData | null>(null);
  const [error, setError] = useState<{
    message: string;
    notFound: boolean;
  } | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = productId
      ? apiFetch<Product>(`/products/${encodeURIComponent(productId)}`, {
          auth: false,
        }).then(fromProduct)
      : apiFetch<CartData>("/cart");

    load
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (cancelled) return;
        setError({
          message:
            err instanceof ApiError ? err.message : "Could not load your order",
          notFound: err instanceof ApiError && err.status === 404,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function pay() {
    setPaying(true);
    try {
      const result = await apiFetch<{ url: string }>("/orders/checkout", {
        method: "POST",
        body: productId ? { source: "buyNow", productId } : { source: "cart" },
      });
      // Go to Stripe's payment page. The button stays disabled while the browser leaves.
      window.location.assign(result.url);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not start the payment",
      );
      setPaying(false);
    }
  }

  if (error) {
    return (
      <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
            {error.notFound ? (
              <SearchX size={28} />
            ) : (
              <TriangleAlert size={28} />
            )}
          </span>
          <h2 className="text-lg font-bold">
            {error.notFound ? "Product not found" : "Could not load your order"}
          </h2>
          <p className="text-sm text-base-content/70">
            {error.notFound ? "It is no longer available." : error.message}
          </p>
          <Link href="/explore" className="btn btn-primary btn-sm">
            Explore products
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="skeleton h-40 w-full" />
        <div className="skeleton h-56 w-full" />
      </div>
    );
  }

  if (data.items.length === 0) {
    return (
      <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <h2 className="text-lg font-bold">Nothing to check out</h2>
          <p className="text-sm text-base-content/70">Your cart is empty.</p>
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
        <h2 className="text-lg font-bold">Review your items</h2>
        {data.items.map((item) => (
          <LineItem key={item.productId} item={item} />
        ))}
      </div>

      <OrderSummary
        count={data.count}
        subtotal={data.subtotal}
        discount={data.discount}
        total={data.total}
      >
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={pay}
          disabled={paying}
        >
          {paying ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <>
              <Lock size={16} /> Pay {formatPrice(data.total)}
            </>
          )}
        </button>
        <p className="text-center text-xs text-base-content/60">
          You will pay securely on Stripe. Your files unlock as soon as the
          payment is confirmed.
        </p>
        <div role="alert" className="alert alert-info alert-soft text-xs">
          Test mode: use the card 4242 4242 4242 4242, any future expiry date,
          any CVC and any ZIP.
        </div>
      </OrderSummary>
    </div>
  );
}
