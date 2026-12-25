"use client";

import { useEffect, useState } from "react";
import { Download, Eye, ShoppingBag, TriangleAlert } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { downloadProduct } from "@/lib/downloads";
import { formatDate, formatPrice } from "@/lib/format";
import type { Paged } from "@/types/product";
import type { Order, PaymentInfo } from "@/types/order";
import Pagination from "@/components/dashboard/Pagination";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";

const PAGE_SIZE = 10;

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

const productsText = (order: Order) =>
  order.items.length > 1
    ? `${order.items[0].name} +${order.items.length - 1} more`
    : (order.items[0]?.name ?? "-");

// The details window loads the order and its transaction record
function OrderDetails({ id, onClose }: { id: string; onClose: () => void }) {
  const [detail, setDetail] = useState<{
    order: Order;
    payment: PaymentInfo | null;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    apiFetch<{ order: Order; payment: PaymentInfo | null }>(
      `/orders/mine/${id}`,
    )
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Could not load this order",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <Modal title="Order details" onClose={onClose} wide>
      {error ? (
        <p className="text-sm text-error">{error}</p>
      ) : !detail ? (
        <div className="skeleton h-64 w-full" />
      ) : (
        <div className="space-y-5">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Order ID
              </dt>
              <dd className="font-semibold">{detail.order.orderNumber}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Date
              </dt>
              <dd className="font-semibold">
                {formatDate(detail.order.paidAt ?? detail.order.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Order status
              </dt>
              <dd>
                <StatusBadge status={detail.order.status} />
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Payment status
              </dt>
              <dd>
                <StatusBadge status={detail.order.paymentStatus} />
              </dd>
            </div>
          </dl>

          <ul className="space-y-2">
            {detail.order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-3 rounded-box border border-base-300 p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg bg-base-300 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-base-content/60">
                    {item.fileType} · {formatPrice(item.finalPrice)}
                  </p>
                </div>
                {detail.order.paymentStatus === "paid" && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => downloadProduct(item.productId)}
                  >
                    <Download size={14} /> Download
                  </button>
                )}
              </li>
            ))}
          </ul>

          <dl className="space-y-2 rounded-box bg-base-200 p-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-base-content/70">Subtotal</dt>
              <dd className="font-semibold">
                {formatPrice(detail.order.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-base-content/70">Discount</dt>
              <dd className="font-semibold text-success">
                -{formatPrice(detail.order.discount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-base-300 pt-2 text-base font-extrabold">
              <dt>Total</dt>
              <dd>{formatPrice(detail.order.total)}</dd>
            </div>
          </dl>

          <div className="rounded-box border border-base-300 p-4 text-sm">
            <p className="mb-2 font-bold">Transaction</p>
            {detail.payment ? (
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Transaction ID
                  </dt>
                  <dd className="break-all font-semibold">
                    {detail.payment.transactionId ?? "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Gateway
                  </dt>
                  <dd className="font-semibold capitalize">
                    {detail.payment.gateway}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Amount
                  </dt>
                  <dd className="font-semibold">
                    {formatPrice(detail.payment.amount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Validated
                  </dt>
                  <dd className="font-semibold">
                    {formatDate(detail.payment.validatedAt)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-base-content/70">
                No payment was recorded for this order.
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function BuyerPurchases() {
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [viewing, setViewing] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (status) params.set("status", status);

    apiFetch<Paged<Order>>(`/orders/mine?${params.toString()}`)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load your purchases",
        );
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, reloadKey]);

  if (error && !data) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load your purchases</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setError("");
              setFetching(true);
              setReloadKey((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-72" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="skeleton h-16 w-full" />
        ))}
      </div>
    );
  }

  const from = (data.page - 1) * data.limit + 1;
  const to = (data.page - 1) * data.limit + data.items.length;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={status === tab.value}
            onClick={() => {
              setFetching(true);
              setStatus(tab.value);
              setPage(1);
            }}
            className={`btn btn-sm shrink-0 rounded-full ${
              status === tab.value
                ? "btn-primary"
                : "btn-ghost border border-base-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShoppingBag size={28} />
            </span>
            <h2 className="text-lg font-bold">No orders here</h2>
            <p className="text-sm text-base-content/70">
              {status
                ? "No orders with this status."
                : "Your orders will appear here after you buy."}
            </p>
          </div>
        </div>
      ) : (
        <div
          className={
            fetching ? "opacity-60 transition-opacity" : "transition-opacity"
          }
        >
          <p className="mb-3 text-sm text-base-content/60">
            Showing {from} to {to} of {data.total}
          </p>

          <div className="hidden overflow-x-auto rounded-box border border-base-300 bg-base-100 md:block">
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order</th>
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => (
                  <tr key={order._id}>
                    <td className="whitespace-nowrap text-sm font-semibold">
                      {order.orderNumber}
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(order.paidAt ?? order.createdAt)}
                    </td>
                    <td className="max-w-56 truncate text-sm">
                      {productsText(order)}
                    </td>
                    <td className="whitespace-nowrap text-sm font-semibold">
                      {formatPrice(order.total)}
                    </td>
                    <td>
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-square"
                        aria-label={`View order ${order.orderNumber}`}
                        title="View details"
                        onClick={() => setViewing(order._id)}
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {data.items.map((order) => (
              <article
                key={order._id}
                className="card border border-base-300 bg-base-100"
              >
                <div className="card-body gap-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{order.orderNumber}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="truncate text-sm">{productsText(order)}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-base-content/60">
                      {formatDate(order.paidAt ?? order.createdAt)}
                    </span>
                    <span className="font-bold">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-base-300 pt-3">
                    <StatusBadge status={order.paymentStatus} />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setViewing(order._id)}
                    >
                      <Eye size={14} /> Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onChange={(next) => {
          setFetching(true);
          setPage(next);
        }}
      />

      {viewing && (
        <OrderDetails id={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}
