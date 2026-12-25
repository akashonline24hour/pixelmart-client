const STYLES: Record<string, string> = {
  pending: "badge-warning",
  approved: "badge-success",
  rejected: "badge-error",
  archived: "badge-neutral",
  paid: "badge-success",
  completed: "badge-success",
  failed: "badge-error",
  cancelled: "badge-error",
  active: "badge-success",
  blocked: "badge-error",
  unpaid: "badge-neutral",
  refunded: "badge-info",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`badge badge-soft capitalize ${STYLES[status] ?? "badge-neutral"}`}
    >
      {status}
    </span>
  );
}
