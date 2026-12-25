import { TriangleAlert } from "lucide-react";

export default function ErrorCard({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
      <div className="card-body items-center gap-3 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
          <TriangleAlert size={28} />
        </span>
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="text-sm text-base-content/70">{message}</p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onRetry}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
