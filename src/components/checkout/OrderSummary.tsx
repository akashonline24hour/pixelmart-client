import type { ReactNode } from "react";
import { formatPrice } from "@/lib/format";

export default function OrderSummary({
  count,
  subtotal,
  discount,
  total,
  children,
}: {
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  children?: ReactNode;
}) {
  return (
    <div className="card border border-base-300 bg-base-100 lg:sticky lg:top-24">
      <div className="card-body gap-4">
        <h2 className="text-lg font-bold">Order summary</h2>

        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-base-content/70">
              Subtotal ({count} {count === 1 ? "item" : "items"})
            </dt>
            <dd className="font-semibold">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-base-content/70">Applicable discount</dt>
            <dd className="font-semibold text-success">
              -{formatPrice(discount)}
            </dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-base-300 pt-3 text-base font-extrabold">
            <dt>Final amount</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>

        {children}
      </div>
    </div>
  );
}
