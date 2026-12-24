"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export default function StarInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div role="radiogroup" aria-label="Rating" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
          className="text-primary transition-transform hover:scale-110"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
        >
          <Star
            size={30}
            className={
              (hover || value) >= star ? "fill-current" : "text-base-300"
            }
          />
        </button>
      ))}
    </div>
  );
}
