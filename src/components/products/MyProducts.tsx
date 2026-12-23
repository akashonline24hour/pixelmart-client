"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Eye,
  PackagePlus,
  Pencil,
  Search,
  SearchX,
  Star,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Paged, Product } from "@/types/product";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/dashboard/Pagination";

const PAGE_SIZE = 10;

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

function PriceCell({ product }: { product: Product }) {
  if (product.discountPrice) {
    return (
      <span className="whitespace-nowrap font-semibold">
        {formatPrice(product.discountPrice)}{" "}
        <span className="text-xs font-normal text-base-content/50 line-through">
          {formatPrice(product.price)}
        </span>
      </span>
    );
  }
  return <span className="font-semibold">{formatPrice(product.price)}</span>;
}

function RatingCell({ product }: { product: Product }) {
  if (product.ratingCount === 0) {
    return <span className="text-xs text-base-content/50">No reviews</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold">
      <Star size={14} className="fill-current text-primary" />
      {product.ratingAverage.toFixed(1)}
      <span className="font-normal text-base-content/50">
        ({product.ratingCount})
      </span>
    </span>
  );
}

function Actions({
  product,
  onDelete,
}: {
  product: Product;
  onDelete: (product: Product) => void;
}) {
  const archived = product.status === "archived";
  return (
    <div className="flex justify-end gap-1">
      <Link
        href={`/dashboard/seller/products/${product._id}`}
        className="btn btn-ghost btn-sm btn-square"
        aria-label={`View ${product.name}`}
        title="View details"
      >
        <Eye size={16} />
      </Link>
      {archived ? (
        <button
          className="btn btn-ghost btn-sm btn-square"
          disabled
          aria-label="Edit"
        >
          <Pencil size={16} />
        </button>
      ) : (
        <Link
          href={`/dashboard/seller/products/${product._id}/edit`}
          className="btn btn-ghost btn-sm btn-square"
          aria-label={`Edit ${product.name}`}
          title="Update"
        >
          <Pencil size={16} />
        </Link>
      )}
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square text-error"
        aria-label={`Delete ${product.name}`}
        title={product.totalSales > 0 ? "Archive" : "Delete"}
        disabled={archived}
        onClick={() => onDelete(product)}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function StatusCell({ product }: { product: Product }) {
  return (
    <div className="space-y-1">
      <StatusBadge status={product.status} />
      {product.status === "rejected" && product.rejectionReason && (
        <p className="max-w-52 text-xs text-error">
          Reason: {product.rejectionReason}
        </p>
      )}
    </div>
  );
}

function ProductRow({
  product,
  onDelete,
}: {
  product: Product;
  onDelete: (product: Product) => void;
}) {
  return (
    <tr>
      <td>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.thumbnail}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg bg-base-300 object-cover"
          />
          <p className="max-w-56 truncate font-semibold">{product.name}</p>
        </div>
      </td>
      <td className="whitespace-nowrap text-sm">{product.category}</td>
      <td>
        <PriceCell product={product} />
      </td>
      <td className="text-sm">{product.totalSales}</td>
      <td>
        <RatingCell product={product} />
      </td>
      <td>
        <StatusCell product={product} />
      </td>
      <td className="whitespace-nowrap text-sm">
        {formatDate(product.createdAt)}
      </td>
      <td>
        <Actions product={product} onDelete={onDelete} />
      </td>
    </tr>
  );
}

function ProductCard({
  product,
  onDelete,
}: {
  product: Product;
  onDelete: (product: Product) => void;
}) {
  return (
    <article className="card h-full overflow-hidden border border-base-300 bg-base-100">
      <figure className="relative aspect-[4/3] w-full bg-base-300">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.thumbnail}
          alt={product.name}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3">
          <StatusBadge status={product.status} />
        </span>
      </figure>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-base-content/60">
            {product.category}
          </p>
          <h3 className="line-clamp-2 font-bold leading-snug">
            {product.name}
          </h3>
        </div>
        {product.status === "rejected" && product.rejectionReason && (
          <p className="text-xs text-error">
            Reason: {product.rejectionReason}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <PriceCell product={product} />
          <RatingCell product={product} />
        </div>
        <p className="text-xs text-base-content/60">
          {product.totalSales} sales · Added {formatDate(product.createdAt)}
        </p>
        <div className="mt-auto border-t border-base-300 pt-3">
          <Actions product={product} onDelete={onDelete} />
        </div>
      </div>
    </article>
  );
}

export default function MyProducts() {
  const [data, setData] = useState<Paged<Product> | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Search after the seller stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      if (next === query) return;
      setFetching(true);
      setQuery(next);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, query]);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (status) params.set("status", status);
    if (query) params.set("q", query);

    apiFetch<Paged<Product>>(`/products/mine?${params.toString()}`)
      .then((result) => {
        if (cancelled) return;
        // Deleting the last product on a page goes back one page
        if (result.items.length === 0 && result.page > 1) {
          setPage(result.page - 1);
          return;
        }
        setData(result);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load your products",
        );
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, query, reloadKey]);

  function changePage(next: number) {
    setFetching(true);
    setPage(next);
  }

  function changeStatus(next: string) {
    setFetching(true);
    setStatus(next);
    setPage(1);
  }

  function retry() {
    setError("");
    setFetching(true);
    setReloadKey((value) => value + 1);
  }

  async function confirmDelete() {
    if (!toDelete) return;

    setDeleting(true);
    try {
      const result = await apiFetch<{ message: string }>(
        `/products/${toDelete._id}`,
        {
          method: "DELETE",
        },
      );
      toast.success(result.message);
      setToDelete(null);
      setFetching(true);
      setReloadKey((value) => value + 1);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not delete the product",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (error && !data) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load your products</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={retry}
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
        <div className="skeleton h-12 w-full" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="skeleton h-16 w-full" />
        ))}
      </div>
    );
  }

  const noProductsAtAll = data.total === 0 && !status && !query;
  const from = (data.page - 1) * data.limit + 1;
  const to = (data.page - 1) * data.limit + data.items.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="input w-full sm:max-w-sm">
          <Search size={16} className="opacity-50" />
          <input
            type="search"
            className="grow"
            placeholder="Search your products"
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
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={status === tab.value}
            onClick={() => changeStatus(tab.value)}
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

      {noProductsAtAll ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <PackagePlus size={28} />
            </span>
            <h2 className="text-lg font-bold">No products yet</h2>
            <p className="text-sm text-base-content/70">
              Add your first product. It goes live after an admin approves it.
            </p>
            <Link
              href="/dashboard/seller/products/add"
              className="btn btn-primary btn-sm"
            >
              Add product
            </Link>
          </div>
        </div>
      ) : data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
              <SearchX size={28} />
            </span>
            <h2 className="text-lg font-bold">No products match</h2>
            <p className="text-sm text-base-content/70">
              Try a different search or status.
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
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Sales</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((product) => (
                  <ProductRow
                    key={product._id}
                    product={product}
                    onDelete={setToDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {data.items.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onDelete={setToDelete}
              />
            ))}
          </div>
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onChange={changePage}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title={
          toDelete && toDelete.totalSales > 0
            ? "Archive this product?"
            : "Delete this product?"
        }
        message={
          toDelete && toDelete.totalSales > 0
            ? `"${toDelete.name}" has ${toDelete.totalSales} sale(s), so it will be archived and hidden from the marketplace. Buyers keep their downloads.`
            : `"${toDelete?.name ?? ""}" and its file will be deleted permanently. This cannot be undone.`
        }
        confirmLabel={
          toDelete && toDelete.totalSales > 0 ? "Archive" : "Delete"
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
