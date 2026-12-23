"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { FILE_TYPES } from "@/lib/constants";
import type { Category } from "@/types/product";

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

export default function ExploreFilters({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false); // only used on phones

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const category = searchParams.get("category") ?? "";
  const rating = searchParams.get("rating") ?? "";
  const fileType = searchParams.get("fileType") ?? "";
  const sort = searchParams.get("sort") ?? "newest";

  const hasFilters = Boolean(
    category ||
    rating ||
    fileType ||
    searchParams.get("minPrice") ||
    searchParams.get("maxPrice"),
  );

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page"); // a new filter always starts on page 1

    const query = next.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  // Wait until the visitor stops typing a price
  useEffect(() => {
    const timer = setTimeout(() => {
      const unchanged =
        (searchParams.get("minPrice") ?? "") === minPrice &&
        (searchParams.get("maxPrice") ?? "") === maxPrice;
      if (unchanged) return;
      update({ minPrice, maxPrice });
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minPrice, maxPrice]);

  // Clears the filters but keeps the search words and the sorting
  function clearFilters() {
    setMinPrice("");
    setMaxPrice("");
    const next = new URLSearchParams();
    const q = searchParams.get("q");
    if (q) next.set("q", q);
    if (searchParams.get("sort"))
      next.set("sort", searchParams.get("sort") as string);
    const query = next.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  return (
    <div className="card border border-base-300 bg-base-100 lg:sticky lg:top-24">
      <div className="card-body gap-0 p-4 sm:p-5">
        <button
          type="button"
          className="flex w-full items-center justify-between lg:cursor-default"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="explore-filters"
        >
          <span className="flex items-center gap-2 text-base font-bold">
            <SlidersHorizontal size={18} /> Filters
            {isPending && (
              <span className="loading loading-spinner loading-xs" />
            )}
          </span>
          <span className="text-xs font-semibold text-primary lg:hidden">
            {open ? "Hide" : "Show"}
          </span>
        </button>

        <div
          id="explore-filters"
          className={`${open ? "block" : "hidden"} space-y-4 pt-4 lg:block`}
        >
          <div>
            <span className={labelClass}>Sort by</span>
            <select
              className="select w-full"
              value={sort}
              onChange={(event) => update({ sort: event.target.value })}
            >
              <option value="newest">Recently added</option>
              <option value="best-selling">Best selling</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>Category</span>
            <select
              className="select w-full"
              value={category}
              onChange={(event) => update({ category: event.target.value })}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item._id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className={labelClass}>Price range (USD)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                className="input w-full"
                placeholder="Min"
                aria-label="Minimum price"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
              />
              <input
                type="number"
                min="0"
                className="input w-full"
                placeholder="Max"
                aria-label="Maximum price"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </div>
          </div>

          <div>
            <span className={labelClass}>Rating</span>
            <select
              className="select w-full"
              value={rating}
              onChange={(event) => update({ rating: event.target.value })}
            >
              <option value="">Any rating</option>
              <option value="4">4 stars and up</option>
              <option value="3">3 stars and up</option>
              <option value="2">2 stars and up</option>
              <option value="1">1 star and up</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>File type</span>
            <select
              className="select w-full"
              value={fileType}
              onChange={(event) => update({ fileType: event.target.value })}
            >
              <option value="">All file types</option>
              {FILE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-outline btn-sm w-full"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
