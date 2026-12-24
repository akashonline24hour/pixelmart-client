import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BadgeCheck, Download, ShieldCheck } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import ProductGallery from "@/components/products/ProductGallery";
import PurchaseActions from "@/components/products/PurchaseActions";
import ProductReviews from "@/components/reviews/ProductReviews";
import UserAvatar from "@/components/layout/UserAvatar";
import Stars from "@/components/ui/Stars";
import { formatBytes, formatDate, formatPrice } from "@/lib/format";
import { publicFetch, publicFetchOptional } from "@/lib/public-api";
import type { Paged, Product } from "@/types/product";
import type { SellerProfile } from "@/types/seller";

type Props = { params: Promise<{ id: string }> };

// Used by both the page and its metadata, so the server is asked only once
const getProduct = cache((id: string) =>
  publicFetchOptional<Product>(`/products/${encodeURIComponent(id)}`),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id).catch(() => null);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: [product.thumbnail],
    },
  };
}

const TRUST_POINTS = [
  { icon: ShieldCheck, text: "Secure payment, verified by our server" },
  { icon: Download, text: "Instant download after you pay" },
  { icon: BadgeCheck, text: "Approved by our review team" },
];

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  // If the server is down this throws, and the error page is shown
  const product = await getProduct(id);
  if (!product) notFound();

  const [seller, more] = await Promise.all([
    publicFetchOptional<SellerProfile>(`/sellers/${product.sellerId}`).catch(
      () => null,
    ),
    publicFetch<Paged<Product>>(
      `/sellers/${product.sellerId}/products?limit=5`,
    ).catch(() => null),
  ]);
  const moreProducts = (more?.items ?? [])
    .filter((item) => item._id !== product._id)
    .slice(0, 4);

  const finalPrice = product.discountPrice ?? product.price;
  const percentOff = product.discountPrice
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  const facts = [
    { label: "Category", value: product.category },
    { label: "File type", value: product.fileType },
    { label: "File size", value: formatBytes(product.fileSize) },
    { label: "Sales", value: String(product.totalSales) },
    { label: "Last updated", value: formatDate(product.updatedAt) },
  ];

  // The live profile when we have it, the saved copy otherwise
  const sellerName = seller?.name ?? product.sellerName;
  const sellerImage = seller?.image ?? product.sellerImage;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="breadcrumbs mb-6 text-sm">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/explore">Explore</Link>
          </li>
          <li>
            <Link
              href={`/explore?category=${encodeURIComponent(product.category)}`}
            >
              {product.category}
            </Link>
          </li>
          <li className="max-w-[10rem] truncate sm:max-w-xs">{product.name}</li>
        </ul>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_390px] lg:items-start">
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          <ProductGallery
            images={[product.thumbnail, ...product.previewImages]}
            name={product.name}
          />

          <section className="card border border-base-300 bg-base-100">
            <div className="card-body gap-3">
              <h2 className="card-title text-lg">About this product</h2>
              <p className="whitespace-pre-line leading-relaxed text-base-content/80">
                {product.description}
              </p>
            </div>
          </section>

          <section className="card border border-base-300 bg-base-100">
            <div className="card-body gap-4">
              <h2 className="card-title text-lg">Product details</h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
                {facts.map((fact) => (
                  <div key={fact.label} className="min-w-0">
                    <dt className="text-xs uppercase tracking-wider text-base-content/60">
                      {fact.label}
                    </dt>
                    <dd className="mt-0.5 break-words font-semibold">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="badge badge-soft badge-primary hover:badge-primary"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <ProductReviews
            productId={product._id}
            average={product.ratingAverage}
            count={product.ratingCount}
          />
        </div>

        {/* Right column */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body gap-5">
              <div className="space-y-2">
                <span className="badge badge-outline">{product.category}</span>
                <h1 className="text-2xl font-extrabold leading-tight tracking-tight">
                  {product.name}
                </h1>
                <Stars
                  rating={product.ratingAverage}
                  count={product.ratingCount}
                  size={16}
                />
                <p className="text-sm text-base-content/70">
                  {product.shortDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <p className="text-3xl font-extrabold">
                  {formatPrice(finalPrice)}
                </p>
                {percentOff > 0 && (
                  <>
                    <p className="text-lg text-base-content/50 line-through">
                      {formatPrice(product.price)}
                    </p>
                    <span className="badge badge-accent font-bold">
                      -{percentOff}%
                    </span>
                  </>
                )}
              </div>

              <PurchaseActions
                productId={product._id}
                sellerId={product.sellerId}
              />

              <ul className="space-y-3 border-t border-base-300 pt-4">
                {TRUST_POINTS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-sm">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon size={16} />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card border border-base-300 bg-base-100">
            <div className="card-body gap-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/60">
                Sold by
              </h2>
              <div className="flex items-center gap-3">
                <UserAvatar name={sellerName} image={sellerImage} size={52} />
                <div className="min-w-0">
                  <Link
                    href={`/sellers/${product.sellerId}`}
                    className="block truncate font-bold hover:text-primary"
                  >
                    {sellerName}
                  </Link>
                  {seller && (
                    <p className="text-xs text-base-content/60">
                      {seller.productCount}{" "}
                      {seller.productCount === 1 ? "product" : "products"} ·{" "}
                      {seller.totalSales} sales
                    </p>
                  )}
                </div>
              </div>
              {seller?.bio && (
                <p className="line-clamp-3 text-sm text-base-content/70">
                  {seller.bio}
                </p>
              )}
              <Link
                href={`/sellers/${product.sellerId}`}
                className="btn btn-outline btn-sm"
              >
                View seller profile
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {moreProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-2xl font-extrabold tracking-tight">
            More from {sellerName}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {moreProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
