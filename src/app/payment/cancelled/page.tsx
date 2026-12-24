"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Ban } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ConfirmStatus } from "@/types/order";

function CancelledContent() {
  const orderId = useSearchParams().get("order");
  const [wasPaid, setWasPaid] = useState(false);

  // Cancel the unpaid order for real, so its Stripe page can no longer be used
  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;

    apiFetch<{ status: ConfirmStatus }>(`/orders/${orderId}/cancel`, {
      method: "POST",
    })
      .then((result) => {
        if (!cancelled && result.status === "paid") setWasPaid(true);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (wasPaid) {
    return (
      <div className="card w-full border border-base-300 bg-base-100">
        <div className="card-body items-center gap-4 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 size={34} />
          </span>
          <h1 className="text-2xl font-extrabold">Your payment went through</h1>
          <p className="text-sm text-base-content/70">
            This order was already paid, so it was not cancelled. Your files are
            in your purchases.
          </p>
          <Link href="/dashboard/buyer/purchases" className="btn btn-primary">
            My purchases
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card w-full border border-base-300 bg-base-100">
      <div className="card-body items-center gap-4 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/15 text-warning">
          <Ban size={34} />
        </span>
        <h1 className="text-2xl font-extrabold">Payment cancelled</h1>
        <p className="text-sm text-base-content/70">
          You were not charged and nothing was bought. Your cart is still there
          if you want to try again.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Link href="/cart" className="btn btn-primary">
            Back to my cart
          </Link>
          <Link href="/explore" className="btn btn-outline">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-10">
      <Suspense fallback={<div className="skeleton h-72 w-full" />}>
        <CancelledContent />
      </Suspense>
    </div>
  );
}
