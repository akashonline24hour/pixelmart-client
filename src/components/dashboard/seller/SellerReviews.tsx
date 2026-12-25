"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatDate } from "@/lib/format";
import type { Paged, Product } from "@/types/product";
import type { SellerReview } from "@/types/review";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Pagination from "@/components/dashboard/Pagination";
import UserAvatar from "@/components/layout/UserAvatar";
import Stars from "@/components/ui/Stars";

const PAGE_SIZE = 10;

export default function SellerReviews() {
  const [page, setPage] = useState(1);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("");

  const products = useApiData<Paged<Product>>("/products/mine?limit=50");

  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (productId) params.set("productId", productId);
  if (rating) params.set("rating", rating);

  const { data, error, fetching, reload } = useApiData<Paged<SellerReview>>(
    `/reviews/seller?${params.toString()}`,
  );

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load the reviews"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) return <div className="skeleton h-72 w-full" />;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 sm:max-w-xl">
        <select
          className="select w-full"
          value={productId}
          aria-label="Filter by product"
          onChange={(event) => {
            setProductId(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All products</option>
          {products.data?.items.map((product) => (
            <option key={product._id} value={product._id}>
              {product.name}
            </option>
          ))}
        </select>
        <select
          className="select w-full"
          value={rating}
          aria-label="Filter by rating"
          onChange={(event) => {
            setRating(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} {value === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
      </div>

      {data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MessageSquare size={28} />
            </span>
            <h2 className="text-lg font-bold">No reviews found</h2>
            <p className="text-sm text-base-content/70">
              {productId || rating
                ? "No reviews match these filters."
                : "Reviews from buyers will appear here."}
            </p>
          </div>
        </div>
      ) : (
        <ul
          className={`space-y-3 ${fetching ? "opacity-60 transition-opacity" : "transition-opacity"}`}
        >
          {data.items.map((review) => (
            <li
              key={review._id}
              className="space-y-2 rounded-box border border-base-300 bg-base-100 p-4"
            >
              <div className="flex flex-wrap items-center gap-3">
                <UserAvatar
                  name={review.buyerName}
                  image={review.buyerImage}
                  size={36}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {review.buyerName}
                  </p>
                  <Link
                    href={`/products/${review.productId}`}
                    className="block truncate text-xs text-base-content/60 hover:text-primary"
                  >
                    on {review.productName}
                  </Link>
                </div>
                <div className="ml-auto flex flex-col items-end gap-1">
                  <Stars rating={review.rating} size={14} />
                  <span className="text-xs text-base-content/60">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
              </div>
              <p className="whitespace-pre-line text-sm text-base-content/80">
                {review.comment}
              </p>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onChange={setPage}
      />
    </div>
  );
}
