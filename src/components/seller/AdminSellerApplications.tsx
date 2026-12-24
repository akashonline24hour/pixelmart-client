"use client";

import { useEffect, useState } from "react";
import { Check, Eye, Search, SearchX, TriangleAlert, X } from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Paged } from "@/types/product";
import type { ApplicationRow } from "@/types/seller";
import Pagination from "@/components/dashboard/Pagination";
import UserAvatar from "@/components/layout/UserAvatar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ReasonDialog from "@/components/ui/ReasonDialog";
import StatusBadge from "@/components/ui/StatusBadge";

const PAGE_SIZE = 10;

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

type PendingAction = { kind: "approve" | "reject"; row: ApplicationRow };

interface Handlers {
  onView: (row: ApplicationRow) => void;
  onApprove: (row: ApplicationRow) => void;
  onReject: (row: ApplicationRow) => void;
}

function RowActions({
  row,
  handlers,
}: {
  row: ApplicationRow;
  handlers: Handlers;
}) {
  const pending = row.application.status === "pending";
  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square"
        title="View application"
        aria-label={`View application of ${row.name}`}
        onClick={() => handlers.onView(row)}
      >
        <Eye size={16} />
      </button>
      {pending && (
        <>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square text-success"
            title="Approve"
            aria-label={`Approve ${row.name}`}
            onClick={() => handlers.onApprove(row)}
          >
            <Check size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square text-warning"
            title="Reject"
            aria-label={`Reject ${row.name}`}
            onClick={() => handlers.onReject(row)}
          >
            <X size={16} />
          </button>
        </>
      )}
    </div>
  );
}

function ViewDialog({
  row,
  handlers,
  onClose,
}: {
  row: ApplicationRow;
  handlers: Handlers;
  onClose: () => void;
}) {
  const app = row.application;
  const facts = [
    { label: "Store name", value: app.storeName },
    { label: "Category", value: app.category },
    { label: "Experience", value: app.experience },
    { label: "Contact number", value: app.phone },
    { label: "Submitted", value: formatDate(app.submittedAt) },
    { label: "Account created", value: formatDate(row.createdAt) },
  ];

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <div className="modal-box max-h-[90vh] w-full max-w-2xl overflow-y-auto">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar name={row.name} image={row.image} size={48} />
            <div className="min-w-0">
              <h3 className="truncate text-lg font-extrabold">{row.name}</h3>
              <p className="truncate text-sm text-base-content/60">
                {row.email}
              </p>
            </div>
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

        <div className="mb-4 flex items-center gap-2">
          <StatusBadge status={app.status} />
          {app.reviewedBy && (
            <span className="text-xs text-base-content/60">
              by {app.reviewedBy}
              {app.reviewedAt ? ` on ${formatDate(app.reviewedAt)}` : ""}
            </span>
          )}
        </div>

        <dl className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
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
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs uppercase tracking-wider text-base-content/60">
              Portfolio
            </dt>
            <dd className="mt-0.5 break-words text-sm font-semibold">
              {app.portfolioUrl ? (
                <a
                  href={app.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-primary"
                >
                  {app.portfolioUrl}
                </a>
              ) : (
                "Not provided"
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-4">
          <p className="text-xs uppercase tracking-wider text-base-content/60">
            Store description
          </p>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-base-content/80">
            {app.storeDescription}
          </p>
        </div>

        {app.reviewNote && (
          <div
            role="alert"
            className="alert alert-info alert-soft mt-4 text-sm"
          >
            Note: {app.reviewNote}
          </div>
        )}

        {app.status === "pending" && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-base-300 pt-4">
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => handlers.onApprove(row)}
            >
              <Check size={16} /> Approve
            </button>
            <button
              type="button"
              className="btn btn-outline btn-warning btn-sm"
              onClick={() => handlers.onReject(row)}
            >
              <X size={16} /> Reject
            </button>
          </div>
        )}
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

export default function AdminSellerApplications() {
  const [data, setData] = useState<Paged<ApplicationRow> | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [viewing, setViewing] = useState<ApplicationRow | null>(null);
  const [action, setAction] = useState<PendingAction | null>(null);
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

    apiFetch<Paged<ApplicationRow>>(`/admin/sellers?${params.toString()}`)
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
            : "Could not load the applications",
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

  async function review(
    row: ApplicationRow,
    kind: "approve" | "reject",
    note?: string,
  ) {
    setActing(true);
    try {
      const result = await apiFetch<{ message: string }>(
        `/admin/sellers/${row.userId}/review`,
        { method: "PATCH", body: { action: kind, note } },
      );
      toast.success(result.message);
      setAction(null);
      setViewing(null);
      reload();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not review the application",
      );
    } finally {
      setActing(false);
    }
  }

  const handlers: Handlers = {
    onView: setViewing,
    onApprove: (row) => setAction({ kind: "approve", row }),
    onReject: (row) => setAction({ kind: "reject", row }),
  };

  if (error && !data) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load the applications</h2>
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
      <label className="input w-full sm:max-w-sm">
        <Search size={16} className="opacity-50" />
        <input
          type="search"
          className="grow"
          placeholder="Search by name, email or store"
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
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
              <SearchX size={28} />
            </span>
            <h2 className="text-lg font-bold">No applications found</h2>
            <p className="text-sm text-base-content/70">
              {status || query
                ? "Try a different search or status."
                : "Seller applications will appear here."}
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
                  <th>Applicant</th>
                  <th>Store</th>
                  <th>Category</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.userId}>
                    <td>
                      <div className="flex items-center gap-3">
                        <UserAvatar name={row.name} image={row.image} />
                        <div className="min-w-0">
                          <p className="max-w-44 truncate font-semibold">
                            {row.name}
                          </p>
                          <p className="max-w-44 truncate text-xs text-base-content/60">
                            {row.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-40 truncate text-sm font-semibold">
                      {row.application.storeName}
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {row.application.category}
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(row.application.submittedAt)}
                    </td>
                    <td>
                      <StatusBadge status={row.application.status} />
                    </td>
                    <td>
                      <RowActions row={row} handlers={handlers} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {data.items.map((row) => (
              <article
                key={row.userId}
                className="card border border-base-300 bg-base-100"
              >
                <div className="card-body gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={row.name} image={row.image} size={44} />
                    <div className="min-w-0">
                      <p className="truncate font-bold">{row.name}</p>
                      <p className="truncate text-xs text-base-content/60">
                        {row.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-semibold">
                      {row.application.storeName}
                    </p>
                    <StatusBadge status={row.application.status} />
                  </div>
                  <p className="text-xs text-base-content/60">
                    {row.application.category} ·{" "}
                    {formatDate(row.application.submittedAt)}
                  </p>
                  <div className="border-t border-base-300 pt-3">
                    <RowActions row={row} handlers={handlers} />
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
        <ViewDialog
          row={viewing}
          handlers={handlers}
          onClose={() => setViewing(null)}
        />
      )}

      {action?.kind === "reject" && (
        <ReasonDialog
          key={action.row.userId}
          title="Reject this application?"
          message={`${action.row.name} will see your reason and can apply again after fixing it.`}
          label="Reason (required)"
          placeholder="For example: please add a link to your previous work."
          confirmLabel="Reject application"
          loading={acting}
          onConfirm={(note) => review(action.row, "reject", note)}
          onCancel={() => setAction(null)}
        />
      )}

      <ConfirmDialog
        open={action?.kind === "approve"}
        title="Approve this seller?"
        message={`${action?.row.name ?? ""} will become a seller right away and can start adding products.`}
        confirmLabel="Approve"
        tone="primary"
        loading={acting}
        onConfirm={() => action && review(action.row, "approve")}
        onCancel={() => setAction(null)}
      />
    </div>
  );
}
