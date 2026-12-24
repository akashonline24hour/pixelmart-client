"use client";

import { useState } from "react";

export default function ReasonDialog({
  title,
  message,
  label,
  placeholder,
  confirmLabel,
  loading = false,
  minLength = 5,
  maxLength = 300,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  label: string;
  placeholder?: string;
  confirmLabel: string;
  loading?: boolean;
  minLength?: number;
  maxLength?: number;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  const length = reason.trim().length;
  const valid = length >= minLength && length <= maxLength;

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <div className="modal-box">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="mt-2 text-sm text-base-content/70">{message}</p>

        <label className="mt-4 block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70">
            {label}
          </span>
          <textarea
            className="textarea h-28 w-full"
            maxLength={maxLength}
            placeholder={placeholder}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
        <p className="mt-1 text-right text-xs text-base-content/60">
          {length}/{maxLength} (at least {minLength})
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
              confirmLabel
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
