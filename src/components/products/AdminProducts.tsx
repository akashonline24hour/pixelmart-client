"use client";

import { useEffect, useState } from "react";
import {
  Archive,
  Check,
  Eye,
  Search,
  SearchX,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { formatBytes, formatDate, formatPrice } from "@/lib/format";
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

type PendingAction = {
  kind: "reject" | "archive" | "delete";
  product: Product;
};

interface Handlers {
  onView: (product: Product) => void;
  onApprove: (product: Product) => void;
  onReject: (product: Product) => void;
  onArchive: (product: Product) => void;
  onDelete: (product: Product) => void;
}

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

// Icon buttons in the table, labeled buttons in cards and in the view window
function ActionButtons({
  product,
  busy,
  handlers,
  labeled = false,
  showView = true,
}: {
  product: Product;
  busy: boolean;
  handlers: Handlers;
  labeled?: boolean;
  showView?: boolean;
}) {
  const canApprove = product.status !== "approved";
  const canReject =
    product.status === "pending" || product.status === "approved";
  const canArchive = product.status !== "archived";
  const hasSales = product.totalSales > 0;

  const base = labeled ? "btn btn-sm" : "btn btn-ghost btn-sm btn-square";

  return (
    <div
      className={`flex flex-wrap gap-2 ${labeled ? "" : "justify-end gap-1"}`}
    >
      {showView && (
        <button
          type="button"
          className={labeled ? "btn btn-outline btn-sm" : base}
          title="View details"
          aria-label={`View ${product.name}`}
          onClick={() => handlers.onView(product)}
        >
          <Eye size={16} /> {labeled && "View"}
        </button>
      )}
      {canApprove && (
        <button
          type="button"
          className={
            labeled ? "btn btn-success btn-sm" : `${base} text-success`
          }
          title="Approve"
          aria-label={`Approve ${product.name}`}
          disabled={busy}
          onClick={() => handlers.onApprove(product)}
        >
          <Check size={16} /> {labeled && "Approve"}
        </button>
      )}
      {canReject && (
        <button
          type="button"
          className={
            labeled
              ? "btn btn-outline btn-warning btn-sm"
              : `${base} text-warning`
          }
          title="Reject"
          aria-label={`Reject ${product.name}`}
          disabled={busy}
          onClick={() => handlers.onReject(product)}
        >
          <X size={16} /> {labeled && "Reject"}
        </button>
      )}
      {canArchive && (
        <button
          type="button"
          className={labeled ? "btn btn-outline btn-sm" : base}
          title="Archive"
          aria-label={`Archive ${product.name}`}
          disabled={busy}
          onClick={() => handlers.onArchive(product)}
        >
          <Archive size={16} /> {labeled && "Archive"}
        </button>
      )}
      <button
        type="button"
        className={
          labeled ? "btn btn-outline btn-error btn-sm" : `${base} text-error`
        }
        title={
          hasSales ? "This product has sales. Archive it instead." : "Delete"
        }
        aria-label={`Delete ${product.name}`}
        disabled={busy || hasSales}
        onClick={() => handlers.onDelete(product)}
      >
        <Trash2 size={16} /> {labeled && "Delete"}
      </button>
    </div>
  );
}

function StatusCell({ product }: { product: Product }) {
  return (
    <div className="space-y-1">
      <StatusBadge status={product.status} />
      {product.status === "rejected" && product.rejectionReason && (
        <p className="max-w-48 text-xs text-error">{product.rejectionReason}</p>
      )}
    </div>
  );
}

function ProductRow({
  product,
  busy,
  handlers,
}: {
  product: Product;
  busy: boolean;
  handlers: Handlers;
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
          <p className="max-w-52 truncate font-semibold">{product.name}</p>
        </div>
      </td>
      <td className="max-w-36 truncate text-sm">{product.sellerName}</td>
      <td className="whitespace-nowrap text-sm">{product.category}</td>
      <td>
        <PriceCell product={product} />
      </td>
      <td>
        <StatusCell product={product} />
      </td>
      <td className="whitespace-nowrap text-sm">
        {formatDate(product.createdAt)}
      </td>
      <td>
        <ActionButtons product={product} busy={busy} handlers={handlers} />
      </td>
    </tr>
  );
}

function ProductCard({
  product,
  busy,
  handlers,
}: {
  product: Product;
  busy: boolean;
  handlers: Handlers;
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
          <p className="truncate text-xs text-base-content/60">
            by {product.sellerName}
          </p>
        </div>
        {product.status === "rejected" && product.rejectionReason && (
          <p className="text-xs text-error">
            Reason: {product.rejectionReason}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <PriceCell product={product} />
          <span className="text-xs text-base-content/60">
            {formatDate(product.createdAt)}
          </span>
        </div>
        <div className="mt-auto border-t border-base-300 pt-3">
          <ActionButtons
            product={product}
            busy={busy}
            handlers={handlers}
            labeled
          />
        </div>
      </div>
    </article>
  );
}

// The admin must give a reason. The seller sees it in My Products.
function RejectDialog({
  product,
  loading,
  onConfirm,
  onCancel,
}: {
  product: Product;
  loading: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  const length = reason.trim().length;
  const valid = length >= 5 && length <= 300;

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <div className="modal-box">
        <h3 className="text-lg font-bold">Reject this product?</h3>
        <p className="mt-2 text-sm text-base-content/70">
          &quot;{product.name}&quot; will be rejected. The seller will see your
          reason and can fix the product and send it again.
        </p>

        <label className="mt-4 block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70">
            Rejection reason (required)
          </span>
          <textarea
            className="textarea h-28 w-full"
            maxLength={300}
            placeholder="For example: the preview images are too small."
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
        <p className="mt-1 text-right text-xs text-base-content/60">
          {length}/300 (at least 5)
        </p>

        <div className="modal-action">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-error"
            disabled={!valid || loading}
            onClick={() => onConfirm(reason.trim())}
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Reject product"
            )}
          </button>
        </div>
      </div>
      <button
        type="button"
        className="modal-backdrop"
        aria-label="Close"
        onClick={onCancel}
      />
    </div>
  );
}

function ViewDialog({
  product,
  busy,
  handlers,
  onClose,
}: {
  product: Product;
  busy: boolean;
  handlers: Handlers;
  onClose: () => void;
}) {
  const facts = [
    { label: "Seller", value: product.sellerName },
    { label: "Category", value: product.category },
    {
      label: "File",
      value: `${product.fileType}, ${formatBytes(product.fileSize)}`,
    },
    { label: "Regular price", value: formatPrice(product.price) },
    {
      label: "Discount price",
      value: product.discountPrice
        ? formatPrice(product.discountPrice)
        : "None",
    },
    { label: "Sales", value: String(product.totalSales) },
    { label: "Submitted", value: formatDate(product.createdAt) },
    { label: "Last updated", value: formatDate(product.updatedAt) },
  ];

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <div className="modal-box max-h-[90vh] w-full max-w-3xl overflow-y-auto">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <StatusBadge status={product.status} />
            <h3 className="text-xl font-extrabold">{product.name}</h3>
            <p className="text-sm text-base-content/70">
              {product.shortDescription}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {product.status === "rejected" && product.rejectionReason && (
          <div
            role="alert"
            className="alert alert-error alert-soft mb-4 text-sm"
          >
            Rejection reason: {product.rejectionReason}
          </div>
        )}

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          {[product.thumbnail, ...product.previewImages].map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="aspect-[4/3] overflow-hidden rounded-box border border-base-300 bg-base-300"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={index === 0 ? "Thumbnail" : `Preview ${index}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>

        <dl className="mb-4 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                {fact.label}
              </dt>
              <dd className="mt-0.5 break-words text-sm font-semibold">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {product.tags.map((tag) => (
            <span key={tag} className="badge badge-soft badge-primary">
              {tag}
            </span>
          ))}
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-base-content/80">
          {product.description}
        </p>

        <div className="mt-6 border-t border-base-300 pt-4">
          <ActionButtons
            product={product}
            busy={busy}
            handlers={handlers}
            labeled
            showView={false}
          />
        </div>
      </div>
      <button
        type="button"
        className="modal-backdrop"
        aria-label="Close"
        onClick={onClose}
      />
    </div>
  );
}

export default function AdminProducts() {
  const [data, setData] = useState<Paged<Product> | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [viewing, setViewing] = useState<Product | null>(null);
  const [action, setAction] = useState<PendingAction | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  // Search after the admin stops typing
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

    apiFetch<Paged<Product>>(`/admin/products?${params.toString()}`)
      .then((result) => {
        if (cancelled) return;
        // Removing the last product on a page goes back one page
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
          err instanceof ApiError ? err.message : "Could not load the products",
        );
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, query, reloadKey]);

  function reload() {
    setFetching(true);
    setReloadKey((value) => value + 1);
  }

  function changePage(next: number) {
    setFetching(true);
    setPage(next);
  }

  function changeStatus(next: string) {
    setFetching(true);
    setStatus(next);
    setPage(1);
  }

  // Returns true when the status was changed
  async function changeProductStatus(
    product: Product,
    next: "approved" | "rejected" | "archived",
    reason?: string,
  ) {
    setBusyId(product._id);
    try {
      const result = await apiFetch<{ message: string }>(
        `/admin/products/${product._id}/status`,
        { method: "PATCH", body: { status: next, reason } },
      );
      toast.success(result.message);
      reload();
      return true;
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not change the status",
      );
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function confirmAction(reason?: string) {
    if (!action) return;

    setActing(true);
    if (action.kind === "reject") {
      if (await changeProductStatus(action.product, "rejected", reason)) {
        setAction(null);
        setViewing(null);
      }
    } else if (action.kind === "archive") {
      if (await changeProductStatus(action.product, "archived")) {
        setAction(null);
        setViewing(null);
      }
    } else {
      try {
        const result = await apiFetch<{ message: string }>(
          `/admin/products/${action.product._id}`,
          { method: "DELETE" },
        );
        toast.success(result.message);
        setAction(null);
        setViewing(null);
        reload();
      } catch (err) {
        toast.error(
          err instanceof ApiError
            ? err.message
            : "Could not delete the product",
        );
      }
    }
    setActing(false);
  }

  const handlers: Handlers = {
    onView: setViewing,
    onApprove: async (product) => {
      if (await changeProductStatus(product, "approved")) setViewing(null);
    },
    onReject: (product) => setAction({ kind: "reject", product }),
    onArchive: (product) => setAction({ kind: "archive", product }),
    onDelete: (product) => setAction({ kind: "delete", product }),
  };

  if (error && !data) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load the products</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setError("");
              reload();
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
      <label className="input w-full sm:max-w-sm">
        <Search size={16} className="opacity-50" />
        <input
          type="search"
          className="grow"
          placeholder="Search by product or seller name"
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

      {data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
              <SearchX size={28} />
            </span>
            <h2 className="text-lg font-bold">No products found</h2>
            <p className="text-sm text-base-content/70">
              {status || query
                ? "Try a different search or status."
                : "Products submitted by sellers will appear here."}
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
                  <th>Seller</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((product) => (
                  <ProductRow
                    key={product._id}
                    product={product}
                    busy={busyId === product._id}
                    handlers={handlers}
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
                busy={busyId === product._id}
                handlers={handlers}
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

      {viewing && (
        <ViewDialog
          product={viewing}
          busy={busyId === viewing._id}
          handlers={handlers}
          onClose={() => setViewing(null)}
        />
      )}

      {action?.kind === "reject" && (
        <RejectDialog
          key={action.product._id}
          product={action.product}
          loading={acting}
          onConfirm={(reason) => confirmAction(reason)}
          onCancel={() => setAction(null)}
        />
      )}

      <ConfirmDialog
        open={action?.kind === "archive"}
        title="Archive this product?"
        message={`"${action?.product.name ?? ""}" will be hidden from the marketplace. Buyers who already bought it keep their downloads.`}
        confirmLabel="Archive"
        tone="primary"
        loading={acting}
        onConfirm={() => confirmAction()}
        onCancel={() => setAction(null)}
      />

      <ConfirmDialog
        open={action?.kind === "delete"}
        title="Delete this product?"
        message={`"${action?.product.name ?? ""}" and its file will be deleted permanently. This cannot be undone.`}
        confirmLabel="Delete"
        loading={acting}
        onConfirm={() => confirmAction()}
        onCancel={() => setAction(null)}
      />
    </div>
  );
}
