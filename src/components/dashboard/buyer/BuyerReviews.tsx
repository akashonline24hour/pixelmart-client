"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Ban, Pencil, Star, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Paged } from "@/types/product";
import type { MyReview } from "@/types/review";
import Pagination from "@/components/dashboard/Pagination";
import ReviewForm from "@/components/reviews/ReviewForm";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Stars from "@/components/ui/Stars";

const PAGE_SIZE = 10;

interface PendingReview {
  productId: string;
  name: string;
  thumbnail: string;
  purchasedAt: string;
}

export default function BuyerReviews() {
  const [pending, setPending] = useState<PendingReview[] | null>(null);
  const [reviews, setReviews] = useState<Paged<MyReview> | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [writing, setWriting] = useState<PendingReview | null>(null);
  const [editing, setEditing] = useState<MyReview | null>(null);
  const [deleting, setDeleting] = useState<MyReview | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiFetch<PendingReview[]>("/reviews/pending"),
      apiFetch<Paged<MyReview>>(`/reviews/mine?page=${page}&limit=${PAGE_SIZE}`),
    ])
      .then(([waiting, mine]) => {
        if (cancelled) return;
        setPending(waiting);
        setReviews(mine);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load your reviews");
      });

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  async function create(rating: number, comment: string) {
    if (!writing) return;
    try {
      const result = await apiFetch<{ message: string }>("/reviews", {
        method: "POST",
        body: { productId: writing.productId, rating, comment },
      });
      toast.success(result.message);
      setWriting(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save your review");
    }
  }

  async function update(rating: number, comment: string) {
    if (!editing) return;
    try {
      const result = await apiFetch<{ message: string }>(`/reviews/${editing._id}`, {
        method: "PUT",
        body: { rating, comment },
      });
      toast.success(result.message);
      setEditing(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update your review");
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      const result = await apiFetch<{ message: string }>(`/reviews/${deleting._id}`, {
        method: "DELETE",
      });
      toast.success(result.message);
      setDeleting(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete your review");
    } finally {
      setBusy(false);
    }
  }

  if (error && !reviews) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load your reviews</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setError("");
              refresh();
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!pending || !reviews) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-32 w-full" />
        <div className="skeleton h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Waiting for your review</h2>
        {pending.length === 0 ? (
          <p className="rounded-box border border-base-300 bg-base-100 p-5 text-sm text-base-content/70">
            You have reviewed everything you bought. Thank you!
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {pending.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-3 rounded-box border border-base-300 bg-base-100 p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-lg bg-base-300 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-base-content/60">
                    Bought {formatDate(item.purchasedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm shrink-0"
                  onClick={() => setWriting(item)}
                >
                  <Star size={14} /> Review
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Your reviews</h2>
        {reviews.items.length === 0 ? (
          <p className="rounded-box border border-base-300 bg-base-100 p-5 text-sm text-base-content/70">
            You have not written any reviews yet.
          </p>
        ) : (
          <>
            <ul className="space-y-3">
              {reviews.items.map((review) => (
                <li
                  key={review._id}
                  className="space-y-2 rounded-box border border-base-300 bg-base-100 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/products/${review.productId}`}
                      className="font-bold hover:text-primary"
                    >
                      {review.productName}
                    </Link>
                    <span className="text-xs text-base-content/60">
                      {formatDate(review.updatedAt)}
                    </span>
                  </div>

                  {review.status === "removed" ? (
                    <div role="alert" className="alert alert-error alert-soft text-sm">
                      <Ban size={16} />
                      <span>Removed by a moderator. Reason: {review.removalReason}</span>
                    </div>
                  ) : (
                    <>
                      <Stars rating={review.rating} size={15} />
                      <p className="whitespace-pre-line text-sm text-base-content/80">
                        {review.comment}
                      </p>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => setEditing(review)}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs text-error"
                          onClick={() => setDeleting(review)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <Pagination
              page={reviews.page}
              totalPages={reviews.totalPages}
              onChange={setPage}
            />
          </>
        )}
      </section>

      {writing && (
        <Modal title={`Review: ${writing.name}`} onClose={() => setWriting(null)}>
          <ReviewForm
            submitLabel="Publish review"
            onSubmit={create}
            onCancel={() => setWriting(null)}
          />
        </Modal>
      )}

      {editing && (
        <Modal title={`Edit review: ${editing.productName}`} onClose={() => setEditing(null)}>
          <ReviewForm
            initial={{ rating: editing.rating, comment: editing.comment }}
            submitLabel="Save changes"
            onSubmit={update}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete your review?"
        message={`Your review of "${deleting?.productName ?? ""}" will be removed and the rating updated.`}
        loading={busy}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}