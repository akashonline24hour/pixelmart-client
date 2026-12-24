"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Download, TriangleAlert } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { notifyCartChanged } from "@/lib/cart-events";
import { downloadProduct } from "@/lib/downloads";
import { formatDate, formatPrice } from "@/lib/format";
import type { ConfirmStatus, Order } from "@/types/order";

type State =
  | { status: "loading" }
  | { status: "paid"; order: Order }
  | { status: "pending" }
  | { status: "error"; message: string };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-10">
      <div className="card w-full border border-base-300 bg-base-100">
        <div className="card-body items-center gap-4 text-center">
          {children}
        </div>
      </div>
    </div>
  );
}

function SuccessContent() {
  const router = useRouter();
  const sessionId = useSearchParams().get("session_id");
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Asks the server, which asks Stripe. Safe to repeat: one payment makes one order.
    async function check(tries: number) {
      try {
        const result = await apiFetch<{ status: ConfirmStatus; order: Order }>(
          "/orders/confirm",
          { method: "POST", body: { sessionId } },
        );
        if (cancelled) return;

        if (result.status === "paid") {
          setState({ status: "paid", order: result.order });
          notifyCartChanged();
        } else if (result.status === "failed") {
          router.replace("/payment/failed");
        } else if (result.status === "cancelled") {
          router.replace(`/payment/cancelled?order=${result.order._id}`);
        } else if (tries < 3) {
          timer = setTimeout(() => check(tries + 1), 2000);
        } else {
          setState({ status: "pending" });
        }
      } catch (err) {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "We could not confirm your payment.",
        });
      }
    }

    check(0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, attempt, router]);

  if (!sessionId) {
    return (
      <Shell>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-error/10 text-error">
          <TriangleAlert size={32} />
        </span>
        <h1 className="text-2xl font-extrabold">Missing payment information</h1>
        <Link href="/explore" className="btn btn-primary">
          Explore products
        </Link>
      </Shell>
    );
  }

  if (state.status === "loading") {
    return (
      <Shell>
        <span className="loading loading-spinner loading-lg text-primary" />
        <h1 className="text-xl font-bold">Confirming your payment...</h1>
        <p className="text-sm text-base-content/70">
          Please do not close this page.
        </p>
      </Shell>
    );
  }

  if (state.status === "pending") {
    return (
      <Shell>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/15 text-warning">
          <Clock size={32} />
        </span>
        <h1 className="text-2xl font-extrabold">
          Your payment is still processing
        </h1>
        <p className="text-sm text-base-content/70">
          It can take a moment. You can check again now, or find your order in
          your purchases later.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((value) => value + 1);
            }}
          >
            Check again
          </button>
          <Link href="/dashboard/buyer/purchases" className="btn btn-outline">
            My purchases
          </Link>
        </div>
      </Shell>
    );
  }

  if (state.status === "error") {
    return (
      <Shell>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-error/10 text-error">
          <TriangleAlert size={32} />
        </span>
        <h1 className="text-2xl font-extrabold">
          We could not confirm your payment
        </h1>
        <p className="text-sm text-base-content/70">{state.message}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
          <Link href="/explore" className="btn btn-outline">
            Explore products
          </Link>
        </div>
      </Shell>
    );
  }

  const { order } = state;

  return (
    <Shell>
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
        <CheckCircle2 size={34} />
      </span>
      <h1 className="text-2xl font-extrabold">Payment successful</h1>
      <p className="text-sm text-base-content/70">
        Thank you! Your files are ready to download.
      </p>

      <dl className="w-full space-y-2 rounded-box bg-base-200 p-4 text-left text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-base-content/70">Order ID</dt>
          <dd className="font-semibold">{order.orderNumber}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-base-content/70">Date</dt>
          <dd className="font-semibold">
            {formatDate(order.paidAt ?? order.createdAt)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-base-content/70">Total paid</dt>
          <dd className="font-semibold">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <ul className="w-full space-y-2 text-left">
        {order.items.map((item) => (
          <li
            key={item.productId}
            className="flex items-center justify-between gap-3 rounded-box border border-base-300 p-3"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                {item.name}
              </span>
              <span className="text-xs text-base-content/60">
                {item.fileType} · {formatPrice(item.finalPrice)}
              </span>
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm shrink-0"
              onClick={() => downloadProduct(item.productId)}
            >
              <Download size={14} /> Download
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap justify-center gap-2 pt-1">
        <Link href="/dashboard/buyer/purchases" className="btn btn-outline">
          My purchases
        </Link>
        <Link href="/explore" className="btn btn-ghost">
          Continue shopping
        </Link>
      </div>
    </Shell>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
