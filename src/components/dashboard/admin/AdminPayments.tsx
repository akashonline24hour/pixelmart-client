"use client";

import { useEffect, useState } from "react";
import { CreditCard, Eye, Search, X } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminPayment } from "@/types/admin";
import type { Paged } from "@/types/product";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Pagination from "@/components/dashboard/Pagination";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";

const PAGE_SIZE = 10;

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
];

function ValidationDetails({
  payment,
  onClose,
}: {
  payment: AdminPayment;
  onClose: () => void;
}) {
  const rows = [
    {
      label: "Transaction ID",
      value: payment.transactionId ?? "-",
      wide: true,
    },
    { label: "Order ID", value: payment.orderNumber },
    { label: "Gateway", value: payment.gateway },
    { label: "Amount recorded", value: formatPrice(payment.amount) },
    {
      label: "Amount confirmed by the gateway",
      value: formatPrice(payment.validation.amountTotal),
    },
    {
      label: "Gateway session status",
      value: payment.validation.sessionStatus,
    },
    {
      label: "Gateway payment status",
      value: payment.validation.paymentStatus,
    },
    { label: "Mode", value: payment.validation.livemode ? "Live" : "Test" },
    {
      label: "Payment methods",
      value: payment.validation.methods.join(", ") || "-",
    },
    { label: "Validated on", value: formatDate(payment.validatedAt) },
  ];

  return (
    <Modal title="Payment validation" onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <StatusBadge status={payment.status} />
          <span className="text-sm text-base-content/70">
            {payment.buyerName} ({payment.buyerEmail})
          </span>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          {rows.map((row) => (
            <div
              key={row.label}
              className={`min-w-0 ${row.wide ? "sm:col-span-2" : ""}`}
            >
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                {row.label}
              </dt>
              <dd className="break-all font-semibold capitalize">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="rounded-box bg-base-200 p-3 text-xs text-base-content/70">
          For your protection, card numbers and other sensitive payment details
          are never stored on PixelMart, so they cannot be shown here.
        </p>
      </div>
    </Modal>
  );
}

export default function AdminPayments() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState<AdminPayment | null>(null);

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

  const { data, error, fetching, reload } = useApiData<Paged<AdminPayment>>(
    `/admin/payments?${params.toString()}`,
  );

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load the payments"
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
          placeholder="Search by transaction ID"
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
              <CreditCard size={28} />
            </span>
            <h2 className="text-lg font-bold">No payments found</h2>
            <p className="text-sm text-base-content/70">
              {status || query
                ? "Try a different search or status."
                : "Payments will appear here."}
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
                  <th>Transaction ID</th>
                  <th>Order ID</th>
                  <th>Buyer</th>
                  <th>Gateway</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Validated</th>
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((payment) => (
                  <tr key={payment._id}>
                    <td className="max-w-44 truncate font-mono text-xs">
                      {payment.transactionId ?? "-"}
                    </td>
                    <td className="whitespace-nowrap text-sm font-semibold">
                      {payment.orderNumber}
                    </td>
                    <td>
                      <p className="max-w-36 truncate text-sm font-semibold">
                        {payment.buyerName}
                      </p>
                      <p className="max-w-36 truncate text-xs text-base-content/60">
                        {payment.buyerEmail}
                      </p>
                    </td>
                    <td className="text-sm capitalize">{payment.gateway}</td>
                    <td className="whitespace-nowrap text-sm font-semibold">
                      {formatPrice(payment.amount)}
                    </td>
                    <td>
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(payment.validatedAt)}
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-square"
                        aria-label={`View validation of ${payment.orderNumber}`}
                        title="Validation details"
                        onClick={() => setViewing(payment)}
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
            {data.items.map((payment) => (
              <article
                key={payment._id}
                className="card border border-base-300 bg-base-100"
              >
                <div className="card-body gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{payment.orderNumber}</p>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="truncate font-mono text-xs text-base-content/70">
                    {payment.transactionId ?? "-"}
                  </p>
                  <p className="truncate text-xs text-base-content/60">
                    {payment.buyerEmail}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-base-content/60">
                      {formatDate(payment.validatedAt)}
                    </span>
                    <span className="font-bold">
                      {formatPrice(payment.amount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm mt-1"
                    onClick={() => setViewing(payment)}
                  >
                    <Eye size={14} /> Validation details
                  </button>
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
        <ValidationDetails payment={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}
