"use client";

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import StarInput from "@/components/reviews/StarInput";

export default function ReviewForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { rating: number; comment: string };
  submitLabel: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  onCancel?: () => void;
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating < 1) {
      toast.error("Choose a rating from 1 to 5 stars");
      return;
    }
    if (comment.trim().length < 10 || comment.trim().length > 1000) {
      toast.error("Write a comment of 10 to 1000 characters");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(rating, comment.trim());
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70">
          Your rating
        </span>
        <StarInput value={rating} onChange={setRating} />
      </div>

      <div>
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70">
          Your review
        </span>
        <textarea
          className="textarea h-28 w-full"
          maxLength={1000}
          placeholder="What did you like? How did you use it?"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
        <p className="mt-1 text-right text-xs text-base-content/60">
          {comment.length}/1000
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={saving}
        >
          {saving ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            submitLabel
          )}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
