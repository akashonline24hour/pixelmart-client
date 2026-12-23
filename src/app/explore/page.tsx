import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SearchX, TriangleAlert } from "lucide-react";
import ExploreFilters from "@/components/products/ExploreFilters";
import ProductCard from "@/components/products/ProductCard";
import ProductSearch from "@/components/products/ProductSearch";
import LinkPagination from "@/components/ui/LinkPagination";
import { publicFetch } from "@/lib/public-api";
import type { Category, Paged, Product } from "@/types/product";

export const metadata: Metadata = { title: "Explore Products" };

const PAGE_SIZE = 12;
const ALLOWED_PARAMS = [
  "q",
  "category",
  "minPrice",
  "maxPrice",
  "rating",
  "fileType",
  "sort",
  "page",
] as const;
const FILTER_PARAMS = [
  "q",
  "category",
  "minPrice",
  "maxPrice",
  "rating",
  "fileType",
];

type RawParams = Record<string, string | string[] | undefined>;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const raw = await searchParams;

  // Keep only the parameters we understand, one value each
  const params = new URLSearchParams();
  for (const key of ALLOWED_PARAMS) {
    const value = raw[key];
    const first = Array.isArray(value) ? value[0] : value;
    if (first) params.set(key, first);
  }
  const requestedPage = Math.max(
    1,
    parseInt(params.get("page") ?? "1", 10) || 1,
  );

  const apiParams = new URLSearchParams(params);
  apiParams.set("limit", String(PAGE_SIZE));

  const [productsResult, categoriesResult] = await Promise.allSettled([
    publicFetch<Paged<Product>>(`/products?${apiParams.toString()}`),
    publicFetch<Category[]>("/categories"),
  ]);
  const data =
    productsResult.status === "fulfilled" ? productsResult.value : null;
  const categories =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];

  // A page number beyond the last page goes to the last page
  if (data && data.total > 0 && requestedPage > data.totalPages) {
    const next = new URLSearchParams(params);
    if (data.totalPages > 1) next.set("page", String(data.totalPages));
    else next.delete("page");
    const query = next.toString();
    redirect(query ? `/explore?${query}` : "/explore");
  }

  const hasFilters = FILTER_PARAMS.some((key) => params.has(key));
  const searchWords = params.get("q");

  return (
    <>
      <section className="bg-neutral text-neutral-content">
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-12 sm:px-6 lg:px-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore products
            </h1>
            <p className="max-w-2xl text-neutral-content/70">
              Browse approved digital assets from independent creators. Search,
              filter and sort to find exactly what your project needs.
            </p>
          </div>
          <div className="max-w-2xl text-base-content">
            <Suspense fallback={<div className="skeleton h-12 w-full" />}>
              <ProductSearch />
            </Suspense>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[280px_1fr] lg:items-start lg:px-8">
        <Suspense fallback={<div className="skeleton h-96 w-full" />}>
          <ExploreFilters categories={categories} />
        </Suspense>

        <div className="min-w-0 space-y-6">
          {data === null ? (
            <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
              <div className="card-body items-center gap-3 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
                  <TriangleAlert size={28} />
                </span>
                <h2 className="text-lg font-bold">Could not load products</h2>
                <p className="text-sm text-base-content/70">
                  The server did not answer. Please try again in a moment.
                </p>
                <Link href="/explore" className="btn btn-primary btn-sm">
                  Try again
                </Link>
              </div>
            </div>
          ) : data.items.length === 0 ? (
            <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
              <div className="card-body items-center gap-3 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
                  <SearchX size={28} />
                </span>
                <h2 className="text-lg font-bold">
                  {hasFilters ? "No products match" : "No products yet"}
                </h2>
                <p className="text-sm text-base-content/70">
                  {hasFilters
                    ? "Try different words, or remove some filters."
                    : "Approved products will appear here."}
                </p>
                {hasFilters && (
                  <Link href="/explore" className="btn btn-outline btn-sm">
                    Reset search and filters
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-base-content/60">
                {data.total} {data.total === 1 ? "product" : "products"}
                {searchWords ? ` for "${searchWords}"` : ""} · page {data.page}{" "}
                of {data.totalPages}
              </p>

              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <LinkPagination
                page={data.page}
                totalPages={data.totalPages}
                params={params}
                basePath="/explore"
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
