import Logo from "@/components/layout/Logo";

export default function Loading() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4"
      role="status"
      aria-live="polite"
    >
      <Logo size={56} className="animate-pulse text-base-content" />
      <p className="text-sm font-medium text-base-content/60">Loading...</p>
    </div>
  );
}
