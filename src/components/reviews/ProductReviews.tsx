"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Ban, Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { toRole } from "@/lib/roles";
import type { MyReviewState, ReviewsPage } from "@/types/review";
import Pagination from "@/components/dashboard/Pagination";
import UserAvatar from "@/components/layout/UserAvatar";
import ReviewForm from "@/components/reviews/ReviewForm";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Stars from "@/components/ui/Stars";

const PAGE_SIZE = 5;

export default function ProductReviews({
  productId,
  average,
  count,
}: {
  productId: string;
  average: number;
  count: number;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userId = user?.id;
  const isBuyer = user ? toRole(user.role) === "buyer" : false;

  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [list, setList] = useState<ReviewsPage | null>(null);
  const [mine, setMine] = useState<MyReviewState | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // The public list (anyone can read it)
  useEffect(() => {
    let cancelled = false;

    apiFetch<ReviewsPage>(
      `/reviews/product/${productId}?page=${page}&limit=${PAGE_SIZE}`,
      { auth: false },
    )
      .then((data) => {
        if (!cancelled) setList(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [productId, page, reloadKey]);

  // This buyer's own situation: did they buy it, and did they already review it?
  useEffect(() => {
    if (!userId || !isBuyer) return;
    let cancelled = false;

    apiFetch<MyReviewState>(`/reviews/mine/${productId}`)
      .then((data) => {
        if (!cancelled) setMine(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [userId, isBuyer, productId, reloadKey]);

  // Reload the lists, and the average shown at the top of the page
  function refresh() {
    setReloadKey((value) => value + 1);
    router.refresh();
  }

  async function submitNew(rating: number, comment: string) {
    try {
      const result = await apiFetch<{ message: string }>("/reviews", {
        method: "POST",
        body: { productId, rating, comment },
      });
      toast.success(result.message);
      setPage(1);
      refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not save your review",
      );
    }
  }

  async function submitEdit(rating: number, comment: string) {
    if (!mine?.review) return;
    try {
      const result = await apiFetch<{ message: string }>(
        `/reviews/${mine.review._id}`,
        {
          method: "PUT",
          body: { rating, comment },
        },
      );
      toast.success(result.message);
      setEditing(false);
      refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update your review",
      );
    }
  }

  async function deleteMine() {
    if (!mine?.review) return;
    setDeleting(true);
    try {
      const result = await apiFetch<{ message: string }>(
        `/reviews/${mine.review._id}`,
        {
          method: "DELETE",
        },
      );
      toast.success(result.message);
      setConfirmDelete(false);
      setMine(null);
      refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not delete your review",
      );
    } finally {
      setDeleting(false);
    }
  }

  const total = list?.total ?? count;
  const distribution = list?.distribution;
  const myReview = mine?.review ?? null;

  return (
    <section className="card border border-base-300 bg-base-100">
      <div className="card-body gap-6">
        <h2 className="card-title text-lg">Customer reviews</h2>

        {/* Summary */}
        {count === 0 ? (
          <p className="text-sm text-base-content/70">
            No reviews yet. Buyers who purchase this product can leave the first
            review.
          </p>
        ) : (
          <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <div className="space-y-1">
              <p className="text-5xl font-extrabold">{average.toFixed(1)}</p>
              <Stars rating={average} size={18} />
              <p className="text-xs text-base-content/60">
                {count} verified {count === 1 ? "review" : "reviews"}
              </p>
            </div>

            {distribution && (
              <ul className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => (
                  <li key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-10 shrink-0 text-base-content/70">
                      {star} star
                    </span>
                    <progress
                      className="progress progress-primary h-2 flex-1"
                      value={distribution[star] ?? 0}
                      max={Math.max(total, 1)}
                    />
                    <span className="w-6 shrink-0 text-right text-base-content/60">
                      {distribution[star] ?? 0}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* The viewer's own panel */}
        {isPending ? null : !user ? (
          <p className="rounded-box bg-base-200 p-4 text-sm text-base-content/70">
            Log in to write a review. Only buyers who purchased this product can
            review it.
          </p>
        ) : isBuyer ? (
          mine === null ? (
            <div className="skeleton h-24 w-full" />
          ) : myReview?.status === "removed" ? (
            <div role="alert" className="alert alert-error alert-soft text-sm">
              <Ban size={18} />
              <div>
                <p className="font-bold">
                  Your review was removed by a moderator
                </p>
                <p>Reason: {myReview.removalReason}</p>
              </div>
            </div>
          ) : myReview ? (
            <div className="space-y-3 rounded-box border border-primary/30 bg-primary/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold">Your review</p>
                {!editing && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => setEditing(true)}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs text-error"
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                )}
              </div>

              {editing ? (
                <ReviewForm
                  initial={{
                    rating: myReview.rating,
                    comment: myReview.comment,
                  }}
                  submitLabel="Save changes"
                  onSubmit={submitEdit}
                  onCancel={() => setEditing(false)}
                />
              ) : (
                <>
                  <Stars rating={myReview.rating} size={16} />
                  <p className="whitespace-pre-line text-sm text-base-content/80">
                    {myReview.comment}
                  </p>
                </>
              )}
            </div>
          ) : mine.purchased ? (
            <div className="space-y-3 rounded-box border border-base-300 p-4">
              <p className="text-sm font-bold">Write a review</p>
              <ReviewForm submitLabel="Publish review" onSubmit={submitNew} />
            </div>
          ) : (
            <p className="rounded-box bg-base-200 p-4 text-sm text-base-content/70">
              Purchase this product to leave a review.
            </p>
          )
        ) : null}

        {/* The reviews */}
        {list && list.items.length > 0 && (
          <div className="space-y-4">
            <ul className="space-y-4">
              {list.items.map((review) => {
                const edited =
                  new Date(review.updatedAt).getTime() -
                    new Date(review.createdAt).getTime() >
                  1000;

                return (
                  <li
                    key={review._id}
                    className="space-y-2 border-t border-base-300 pt-4 first:border-0 first:pt-0"
                  >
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
                        <p className="text-xs text-base-content/60">
                          {formatDate(review.updatedAt)}
                          {edited && " (edited)"}
                        </p>
                      </div>
                      <div className="ml-auto">
                        <Stars rating={review.rating} size={14} />
                      </div>
                    </div>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-base-content/80">
                      {review.comment}
                    </p>
                  </li>
                );
              })}
            </ul>

            <Pagination
              page={list.page}
              totalPages={list.totalPages}
              onChange={setPage}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete your review?"
        message="Your review will be removed and the product's rating will be updated."
        loading={deleting}
        onConfirm={deleteMine}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  );
}
