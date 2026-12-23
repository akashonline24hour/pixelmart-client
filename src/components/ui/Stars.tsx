import { Star } from "lucide-react";

export default function Stars({
  rating,
  count,
  size = 14,
}: {
  rating: number;
  count?: number;
  size?: number;
}) {
  if (count === 0) {
    return <span className="text-xs text-base-content/50">No reviews yet</span>;
  }

  const rounded = Math.round(rating);

  return (
    <span
      className="inline-flex items-center gap-1.5"
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      <span className="flex gap-0.5 text-primary">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={size}
            className={index < rounded ? "fill-current" : "text-base-300"}
          />
        ))}
      </span>
      <span className="text-xs font-semibold">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-xs text-base-content/50">({count})</span>
      )}
    </span>
  );
}
