export default function ProductLoading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      role="status"
      aria-label="Loading product"
    >
      <div className="skeleton mb-6 h-5 w-72" />
      <div className="grid gap-8 lg:grid-cols-[1fr_390px]">
        <div className="space-y-6">
          <div className="skeleton aspect-[4/3] w-full" />
          <div className="skeleton h-40 w-full" />
          <div className="skeleton h-32 w-full" />
        </div>
        <div className="space-y-6">
          <div className="skeleton h-96 w-full" />
          <div className="skeleton h-48 w-full" />
        </div>
      </div>
    </div>
  );
}
