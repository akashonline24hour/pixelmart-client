export default function ExploreLoading() {
  return (
    <div role="status" aria-label="Loading products">
      <div className="bg-neutral">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-12 sm:px-6 lg:px-8">
          <div className="skeleton h-10 w-64 bg-base-300/20" />
          <div className="skeleton h-12 w-full max-w-2xl bg-base-300/20" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
        <div className="skeleton h-96 w-full" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton h-96 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
