"use client";

import { useEffect, useState } from "react";
import { Receipt, Search, X } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatDate, formatPrice } from "@/lib/format";
import type { Paged } from "@/types/product";
import type { SaleRow } from "@/types/dashboard";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Pagination from "@/components/dashboard/Pagination";

const PAGE_SIZE = 10;

export default function SellerSales() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  // Search after the seller stops typing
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
  if (query) params.set("q", query);

  const { data, error, fetching, reload } = useApiData<Paged<SaleRow>>(
    `/dashboard/seller/sales?${params.toString()}`,
  );

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load your sales"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-12 w-full" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="skeleton h-14 w-full" />
        ))}
      </div>
    );
  }

  const from = (data.page - 1) * data.limit + 1;
  const to = (data.page - 1) * data.limit + data.items.length;

  return (
    <div className="space-y-4">
      <label className="input w-full sm:max-w-sm">
        <Search size={16} className="opacity-50" />
        <input
          type="search"
          className="grow"
          placeholder="Search by product or order ID"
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

      {data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Receipt size={28} />
            </span>
            <h2 className="text-lg font-bold">No sales found</h2>
            <p className="text-sm text-base-content/70">
              {query
                ? "Try a different search."
                : "Paid orders for your products will appear here."}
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
                  <th>Product</th>
                  <th>Purchase date</th>
                  <th>Qty</th>
                  <th>Gross sale</th>
                  <th>Commission (10%)</th>
                  <th>Net earnings</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={`${row.orderId}-${row.productId}`}>
                    <td className="whitespace-nowrap text-sm font-semibold">
                      {row.orderNumber}
                    </td>
                    <td className="max-w-56 truncate text-sm">
                      {row.productName}
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(row.paidAt)}
                    </td>
                    <td className="text-sm">{row.quantity}</td>
                    <td className="whitespace-nowrap text-sm">
                      {formatPrice(row.gross)}
                    </td>
                    <td className="whitespace-nowrap text-sm text-base-content/70">
                      -{formatPrice(row.commission)}
                    </td>
                    <td className="whitespace-nowrap text-sm font-bold text-success">
                      {formatPrice(row.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {data.items.map((row) => (
              <article
                key={`${row.orderId}-${row.productId}`}
                className="card border border-base-300 bg-base-100"
              >
                <div className="card-body gap-2 p-4">
                  <p className="truncate font-bold">{row.productName}</p>
                  <p className="text-xs text-base-content/60">
                    {row.orderNumber} · {formatDate(row.paidAt)}
                  </p>
                  <dl className="mt-1 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="text-base-content/60">Gross</dt>
                      <dd className="font-semibold">
                        {formatPrice(row.gross)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-base-content/60">Commission</dt>
                      <dd className="font-semibold">
                        -{formatPrice(row.commission)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-base-content/60">Net</dt>
                      <dd className="font-bold text-success">
                        {formatPrice(row.net)}
                      </dd>
                    </div>
                  </dl>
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
    </div>
  );
}
