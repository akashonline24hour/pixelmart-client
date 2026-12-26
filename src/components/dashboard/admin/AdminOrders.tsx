"use client";

import { useEffect, useState } from "react";
import { Eye, Receipt, Search, X } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminPayment } from "@/types/admin";
import type { Order } from "@/types/order";
import type { Paged } from "@/types/product";
import ErrorCard from "@/components/dashboard/ErrorCard";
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

function OrderDetails({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, error } = useApiData<{
    order: Order;
    payment: AdminPayment | null;
  }>(`/admin/orders/${id}`);

  return (
    <Modal title="Order details" onClose={onClose} wide>
      {error ? (
        <p className="text-sm text-error">{error}</p>
      ) : !data ? (
        <div className="skeleton h-64 w-full" />
      ) : (
        <div className="space-y-5">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Order ID
              </dt>
              <dd className="font-semibold">{data.order.orderNumber}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Order date
              </dt>
              <dd className="font-semibold">
                {formatDate(data.order.createdAt)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Buyer
              </dt>
              <dd className="truncate font-semibold">{data.order.buyerName}</dd>
              <dd className="truncate text-xs text-base-content/60">
                {data.order.buyerEmail}
              </dd>
            </div>
            <div className="flex gap-6">
              <div>
                <dt className="text-xs uppercase tracking-wider text-base-content/60">
                  Order
                </dt>
                <dd>
                  <StatusBadge status={data.order.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-base-content/60">
                  Payment
                </dt>
                <dd>
                  <StatusBadge status={data.order.paymentStatus} />
                </dd>
              </div>
            </div>
          </dl>

          <ul className="space-y-2">
            {data.order.items.map((item) => (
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
                    by {item.sellerName} · commission{" "}
                    {formatPrice(item.commission)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold">
                  {formatPrice(item.finalPrice)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 rounded-box bg-base-200 p-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-base-content/70">Subtotal</dt>
              <dd className="font-semibold">
                {formatPrice(data.order.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-base-content/70">Discount</dt>
              <dd className="font-semibold text-success">
                -{formatPrice(data.order.discount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-base-300 pt-2 text-base font-extrabold">
              <dt>Total</dt>
              <dd>{formatPrice(data.order.total)}</dd>
            </div>
          </dl>

          <div className="rounded-box border border-base-300 p-4 text-sm">
            <p className="mb-2 font-bold">Transaction</p>
            {data.payment ? (
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Transaction ID
                  </dt>
                  <dd className="break-all font-semibold">
                    {data.payment.transactionId ?? "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Gateway
                  </dt>
                  <dd className="font-semibold capitalize">
                    {data.payment.gateway}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Status
                  </dt>
                  <dd>
                    <StatusBadge status={data.payment.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-base-content/60">
                    Validated
                  </dt>
                  <dd className="font-semibold">
                    {formatDate(data.payment.validatedAt)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-base-content/70">
                No payment has been recorded for this order.
              </p>
            )}
          </div>

          <p className="text-xs text-base-content/60">
            An order becomes paid only when the payment is verified with Stripe.
            Admins cannot mark an order as paid by hand.
          </p>
        </div>
      )}
    </Modal>
  );
}

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState<string | null>(null);

  // Search after the admin stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      if (next === query) return;
      setQuery(next);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, query]);

  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (status) params.set("status", status);
  if (query) params.set("q", query);

  const { data, error, fetching, reload } = useApiData<Paged<Order>>(
    `/admin/orders?${params.toString()}`,
  );

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load the orders"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-12 w-full" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="skeleton h-16 w-full" />
        ))}
      </div>
    );
  }

  const from = (data.page - 1) * data.limit + 1;
  const to = (data.page - 1) * data.limit + data.items.length;

  return (
    <div className="space-y-4">
      <label className="input w-full sm:max-w-md">
        <Search size={16} className="opacity-50" />
        <input
          type="search"
          className="grow"
          placeholder="Search by order ID or buyer email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {search && (
          <button
            type="button"
            className="btn btn-ghost btn-xs btn-circle"
            aria-label="Clear search"
            onClick={() => setSearch("")}
          >
            <X size={14} />
          </button>
        )}
      </label>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={status === tab.value}
            onClick={() => {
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
              <Receipt size={28} />
            </span>
            <h2 className="text-lg font-bold">No orders found</h2>
            <p className="text-sm text-base-content/70">
              {status || query
                ? "Try a different search or status."
                : "Orders will appear here."}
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
                  <th>Buyer</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order</th>
                  <th>Date</th>
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => (
                  <tr key={order._id}>
                    <td className="whitespace-nowrap text-sm font-semibold">
                      {order.orderNumber}
                    </td>
                    <td>
                      <p className="max-w-40 truncate text-sm font-semibold">
                        {order.buyerName}
                      </p>
                      <p className="max-w-40 truncate text-xs text-base-content/60">
                        {order.buyerEmail}
                      </p>
                    </td>
                    <td className="max-w-48 truncate text-sm">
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
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(order.createdAt)}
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
                <div className="card-body gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{order.orderNumber}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="truncate text-sm">{productsText(order)}</p>
                  <p className="truncate text-xs text-base-content/60">
                    {order.buyerEmail}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-base-content/60">
                      {formatDate(order.createdAt)}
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
        onChange={setPage}
      />

      {viewing && (
        <OrderDetails id={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}
