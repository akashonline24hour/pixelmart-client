"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, ShoppingCart, Zap } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { notifyCartChanged } from "@/lib/cart-events";
import { downloadProduct } from "@/lib/downloads";
import { toRole } from "@/lib/roles";

export default function PurchaseActions({
  productId,
  sellerId,
}: {
  productId: string;
  sellerId: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userId = user?.id;
  const isBuyer = user ? toRole(user.role) === "buyer" : false;

  const [owned, setOwned] = useState<boolean | null>(null);
  const [adding, setAdding] = useState(false);
  const [inCart, setInCart] = useState(false);

  // Does this buyer already own the product?
  useEffect(() => {
    if (!userId || !isBuyer) return;
    let cancelled = false;

    apiFetch<{ productId: string }[]>("/downloads")
      .then((list) => {
        if (!cancelled)
          setOwned(list.some((item) => item.productId === productId));
      })
      .catch(() => {
        if (!cancelled) setOwned(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, isBuyer, productId]);

  async function addToCart() {
    setAdding(true);
    try {
      const result = await apiFetch<{ message: string }>("/cart", {
        method: "POST",
        body: { productId },
      });
      toast.success(result.message);
      setInCart(true);
      notifyCartChanged();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not add to your cart",
      );
    } finally {
      setAdding(false);
    }
  }

  if (isPending) return <div className="skeleton h-28 w-full" />;

  // Guests are sent to Login and come back afterwards
  if (!user) {
    const toLogin = (redirectTo: string) => {
      toast.info("Please log in to purchase this product");
      router.push(`/login?redirect=${encodeURIComponent(redirectTo)}`);
    };

    return (
      <div className="space-y-3">
        <button
          type="button"
          className="btn btn-primary btn-lg w-full"
          onClick={() => toLogin(`/checkout?product=${productId}`)}
        >
          <Zap size={18} /> Buy now
        </button>
        <button
          type="button"
          className="btn btn-outline w-full"
          onClick={() => toLogin(`/products/${productId}`)}
        >
          <ShoppingCart size={18} /> Add to cart
        </button>
        <p className="text-center text-xs text-base-content/60">
          You need an account to buy.{" "}
          <Link
            href={`/register?redirect=${encodeURIComponent(`/products/${productId}`)}`}
            className="link font-semibold text-primary"
          >
            Create one for free
          </Link>
        </p>
      </div>
    );
  }

  if (!isBuyer) {
    const role = toRole(user.role);
    const own = user.id === sellerId;
    return (
      <div role="alert" className="alert alert-info alert-soft text-sm">
        {own
          ? "This is your product. You can manage it from your seller dashboard."
          : `Only buyer accounts can purchase products. You are logged in as a ${role}.`}
      </div>
    );
  }

  if (owned === null) return <div className="skeleton h-28 w-full" />;

  if (owned) {
    return (
      <div className="space-y-3">
        <div role="alert" className="alert alert-success alert-soft text-sm">
          <CheckCircle2 size={18} /> You own this product.
        </div>
        <button
          type="button"
          className="btn btn-primary btn-lg w-full"
          onClick={() => downloadProduct(productId)}
        >
          <Download size={18} /> Download
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        className="btn btn-primary btn-lg w-full"
        onClick={() => router.push(`/checkout?product=${productId}`)}
      >
        <Zap size={18} /> Buy now
      </button>

      {inCart ? (
        <Link href="/cart" className="btn btn-outline btn-success w-full">
          <CheckCircle2 size={18} /> In your cart. View cart
        </Link>
      ) : (
        <button
          type="button"
          className="btn btn-outline w-full"
          onClick={addToCart}
          disabled={adding}
        >
          {adding ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <>
              <ShoppingCart size={18} /> Add to cart
            </>
          )}
        </button>
      )}

      <p className="flex items-center justify-center gap-1.5 text-xs text-base-content/60">
        <Download size={13} /> Instant download after payment
      </p>
    </div>
  );
}
