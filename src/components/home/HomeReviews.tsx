import Link from "next/link";
import Stars from "@/components/ui/Stars";
import { RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import type { Review } from "@/types/review";

export default function HomeReviews({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="bg-base-200/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Customer reviews"
          title="Words from verified buyers"
          description="Real reviews from people who bought and downloaded these products."
        />

        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <RevealItem key={review._id} className="h-full">
              <figure className="flex h-full flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-6">
                <Stars rating={review.rating} size={16} />
                <blockquote className="line-clamp-5 flex-1 text-sm leading-relaxed text-base-content/80">
                  {review.comment}
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-base-300 pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-content">
                    {review.reviewerName.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">
                      {review.reviewerName}
                    </span>
                    <Link
                      href={`/products/${review.productId}`}
                      className="block truncate text-xs text-base-content/60 hover:text-primary"
                    >
                      on {review.productName}
                    </Link>
                  </span>
                </figcaption>
              </figure>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
