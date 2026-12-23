import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CalendarDays, Package, ShoppingBag } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import UserAvatar from "@/components/layout/UserAvatar";
import LinkPagination from "@/components/ui/LinkPagination";
import { formatDate } from "@/lib/format";
import { publicFetch, publicFetchOptional } from "@/lib/public-api";
import type { Paged, Product } from "@/types/product";
import type { SellerProfile } from "@/types/seller";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

const PAGE_SIZE = 12;

const getSeller = cache((id: string) =>
  publicFetchOptional<SellerProfile>(`/sellers/${encodeURIComponent(id)}`),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const seller = await getSeller(id).catch(() => null);
  if (!seller) return { title: "Seller not found" };
  return {
    title: `${seller.name} (seller)`,
    description:
      seller.bio || `Digital products by ${seller.name} on PixelMart.`,
  };
}

export default async function SellerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const raw = await searchParams;
  const pageValue = Array.isArray(raw.page) ? raw.page[0] : raw.page;
  const page = Math.max(1, parseInt(pageValue ?? "1", 10) || 1);

  const seller = await getSeller(id);
  if (!seller) notFound();

  const products = await publicFetch<Paged<Product>>(
    `/sellers/${encodeURIComponent(id)}/products?page=${page}&limit=${PAGE_SIZE}`,
  ).catch(() => null);

  const params2 = new URLSearchParams();
  if (page > 1) params2.set("page", String(page));

  const stats = [
    { icon: Package, label: "Products", value: String(seller.productCount) },
    { icon: ShoppingBag, label: "Sales", value: String(seller.totalSales) },
    {
      icon: CalendarDays,
      label: "Member since",
      value: formatDate(seller.memberSince),
    },
  ];

  return (
    <>
      <section className="bg-neutral text-neutral-content">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <UserAvatar name={seller.name} image={seller.image} size={96} />
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight">
                {seller.name}
              </h1>
              <span className="badge badge-accent">Seller</span>
            </div>
            {seller.bio && (
              <p className="max-w-2xl text-neutral-content/70">{seller.bio}</p>
            )}
            <dl className="flex flex-wrap gap-x-8 gap-y-3 pt-1">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={16} className="text-accent" />
                  <dt className="text-sm text-neutral-content/60">{label}</dt>
                  <dd className="text-sm font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight">
          Products by {seller.name}
        </h2>

        {products === null ? (
          <p className="rounded-box border border-base-300 bg-base-200 p-8 text-center text-base-content/70">
            Could not load the products. Please try again in a moment.
          </p>
        ) : products.items.length === 0 ? (
          <p className="rounded-box border border-base-300 bg-base-200 p-8 text-center text-base-content/70">
            This seller has no approved products yet.
          </p>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            <LinkPagination
              page={products.page}
              totalPages={products.totalPages}
              params={params2}
              basePath={`/sellers/${id}`}
            />
          </>
        )}
      </div>
    </>
  );
}
