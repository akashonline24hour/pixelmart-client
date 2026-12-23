import Stars from "@/components/ui/Stars";

export default function ReviewsSection({
  average,
  count,
}: {
  average: number;
  count: number;
}) {
  return (
    <section className="card border border-base-300 bg-base-100">
      <div className="card-body gap-4">
        <h2 className="card-title text-lg">Customer reviews</h2>

        {count === 0 ? (
          <p className="text-sm text-base-content/70">
            No reviews yet. Buyers who purchase this product can leave the first
            review.
          </p>
        ) : (
          <div className="flex items-center gap-4">
            <p className="text-4xl font-extrabold">{average.toFixed(1)}</p>
            <div className="space-y-1">
              <Stars rating={average} count={count} size={18} />
              <p className="text-xs text-base-content/60">
                {count} verified {count === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
