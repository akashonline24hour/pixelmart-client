"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Search, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiData } from "@/hooks/useApiData";
import type { AdminReview } from "@/types/admin";
import type { Paged } from "@/types/product";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Pagination from "@/components/dashboard/Pagination";
import UserAvatar from "@/components/layout/UserAvatar";
import ReasonDialog from "@/components/ui/ReasonDialog";
import Stars from "@/components/ui/Stars";
import StatusBadge from "@/components/ui/StatusBadge";

const PAGE_SIZE = 10;

export default function AdminReviews() {
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [removing, setRemoving] = useState<AdminReview | null>(null);
  const [acting, setActing] = useState(false);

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
  if (rating) params.set("rating", rating);
  if (status) params.set("status", status);
  if (query) params.set("q", query);

  const { data, error, fetching, reload } = useApiData<Paged<AdminReview>>(
    `/admin/reviews?${params.toString()}`,
  );

  async function remove(reason: string) {
    if (!removing) return;
    setActing(true);
    try {
      const result = await apiFetch<{ message: string }>(
        `/admin/reviews/${removing._id}/remove`,
        { method: "PATCH", body: { reason } },
      );
      toast.success(result.message);
      setRemoving(null);
      reload();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not remove the review",
      );
    } finally {
      setActing(false);
    }
  }

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load the reviews"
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
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
        <label className="input w-full">
          <Search size={16} className="opacity-50" />
          <input
            type="search"
            className="grow"
            placeholder="Search by reviewer or product"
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
        <select
          className="select w-full sm:w-40"
          value={rating}
          aria-label="Filter by rating"
          onChange={(event) => {
            setRating(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} {value === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
        <select
          className="select w-full sm:w-40"
          value={status}
          aria-label="Filter by status"
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">Any status</option>
          <option value="active">Published</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      {data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MessageSquare size={28} />
            </span>
            <h2 className="text-lg font-bold">No reviews found</h2>
            <p className="text-sm text-base-content/70">
              {rating || status || query
                ? "Try different filters."
                : "Reviews will appear here."}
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
                  <th>Reviewer</th>
                  <th>Product</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((review) => (
                  <tr key={review._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={review.buyerName}
                          image={review.buyerImage}
                          size={32}
                        />
                        <span className="max-w-32 truncate text-sm font-semibold">
                          {review.buyerName}
                        </span>
                      </div>
                    </td>
                    <td className="max-w-40 truncate text-sm">
                      {review.productName}
                    </td>
                    <td>
                      <Stars rating={review.rating} size={13} />
                    </td>
                    <td className="max-w-xs">
                      <p
                        className="line-clamp-2 text-sm"
                        title={review.comment}
                      >
                        {review.comment}
                      </p>
                      {review.status === "removed" && review.removalReason && (
                        <p className="mt-1 text-xs text-error">
                          Reason: {review.removalReason}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(review.createdAt)}
                    </td>
                    <td>
                      <StatusBadge
                        status={
                          review.status === "active" ? "approved" : "rejected"
                        }
                      />
                    </td>
                    <td className="text-right">
                      {review.status === "active" && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm btn-square text-error"
                          title="Remove review"
                          aria-label={`Remove the review by ${review.buyerName}`}
                          onClick={() => setRemoving(review)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {data.items.map((review) => (
              <article
                key={review._id}
                className="card border border-base-300 bg-base-100"
              >
                <div className="card-body gap-2 p-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={review.buyerName}
                      image={review.buyerImage}
                      size={36}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {review.buyerName}
                      </p>
                      <p className="truncate text-xs text-base-content/60">
                        {review.productName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Stars rating={review.rating} size={14} />
                    <span className="text-xs text-base-content/60">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-base-content/80">
                    {review.comment}
                  </p>
                  {review.status === "removed" ? (
                    <p className="text-xs text-error">
                      Removed. Reason: {review.removalReason}
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-outline btn-error btn-sm mt-1"
                      onClick={() => setRemoving(review)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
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

      {removing && (
        <ReasonDialog
          key={removing._id}
          title="Remove this review?"
          message={`The review by ${removing.buyerName} will be hidden and the product's rating will be recalculated. The reason is kept for the record.`}
          label="Moderation reason (required)"
          placeholder="For example: contains an advertisement link."
          confirmLabel="Remove review"
          loading={acting}
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
