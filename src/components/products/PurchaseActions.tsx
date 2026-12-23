"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, ShoppingCart, Zap } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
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

  if (isPending) return <div className="skeleton h-28 w-full" />;

  const user = session?.user;

  // Guests are sent to Login and come back to this product afterwards
  function askToLogin() {
    toast.info("Please log in to purchase this product");
    router.push(
      `/login?redirect=${encodeURIComponent(`/products/${productId}`)}`,
    );
  }

  if (!user) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          className="btn btn-primary btn-lg w-full"
          onClick={askToLogin}
        >
          <Zap size={18} /> Buy now
        </button>
        <button
          type="button"
          className="btn btn-outline w-full"
          onClick={askToLogin}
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

  const role = toRole(user.role);

  if (role !== "buyer") {
    const own = user.id === sellerId;
    return (
      <div role="alert" className="alert alert-info alert-soft text-sm">
        {own
          ? "This is your product. You can manage it from your seller dashboard."
          : `Only buyer accounts can purchase products. You are logged in as a ${role}.`}
      </div>
    );
  }

  // Step 5 adds the cart and checkout
  return (
    <div className="space-y-3">
      <button
        type="button"
        className="btn btn-primary btn-lg w-full"
        onClick={() => toast.info("Checkout is added in the next step")}
      >
        <Zap size={18} /> Buy now
      </button>
      <button
        type="button"
        className="btn btn-outline w-full"
        onClick={() => toast.info("The cart is added in the next step")}
      >
        <ShoppingCart size={18} /> Add to cart
      </button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-base-content/60">
        <Download size={13} /> Instant download after payment
      </p>
    </div>
  );
}
