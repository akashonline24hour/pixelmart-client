import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";
import Stars from "@/components/ui/Stars";

export default function ProductCard({ product }: { product: Product }) {
  const finalPrice = product.discountPrice ?? product.price;
  const percentOff = product.discountPrice
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  return (
    <article className="card group h-full overflow-hidden border border-base-300 bg-base-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <figure className="relative aspect-[4/3] w-full overflow-hidden bg-base-300">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.thumbnail}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="badge badge-sm absolute left-3 top-3 border-0 bg-base-100/90 text-base-content">
          {product.category}
        </span>
        {percentOff > 0 && (
          <span className="badge badge-sm badge-accent absolute right-3 top-3 font-bold">
            -{percentOff}%
          </span>
        )}
      </figure>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1">
          <h3 className="line-clamp-2 min-h-[2.8rem] text-base font-bold leading-snug">
            {product.name}
          </h3>
          <p className="truncate text-xs text-base-content/60">
            by {product.sellerName}
          </p>
        </div>

        <Stars rating={product.ratingAverage} count={product.ratingCount} />

        <div className="flex items-end justify-between gap-2">
          <p className="text-xl font-extrabold">
            {formatPrice(finalPrice)}
            {percentOff > 0 && (
              <span className="ml-2 text-sm font-normal text-base-content/50 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </p>
          <span className="badge badge-outline badge-sm">
            {product.fileType}
          </span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="btn btn-primary btn-block mt-auto"
        >
          View details <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
