import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";

export const metadata: Metadata = { title: "Payment Failed" };

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-10">
      <div className="card w-full border border-base-300 bg-base-100">
        <div className="card-body items-center gap-4 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-error/10 text-error">
            <XCircle size={34} />
          </span>
          <h1 className="text-2xl font-extrabold">Payment failed</h1>
          <p className="text-sm text-base-content/70">
            We could not complete your payment, so your order was not placed. If
            money was taken from your account, it is returned automatically. You
            can try again whenever you are ready.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Link href="/cart" className="btn btn-primary">
              Back to my cart
            </Link>
            <Link href="/contact" className="btn btn-outline">
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
