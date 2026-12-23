"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, SearchX, Star, TriangleAlert } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { formatBytes, formatDate, formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";
import StatusBadge from "@/components/ui/StatusBadge";

export default function SellerProductDetails({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<{
    message: string;
    notFound: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiFetch<Product>(`/products/mine/${id}`)
      .then((data) => {
        if (!cancelled) setProduct(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError({
          message:
            err instanceof ApiError
              ? err.message
              : "Could not load this product",
          notFound: err instanceof ApiError && err.status === 404,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
            {error.notFound ? (
              <SearchX size={28} />
            ) : (
              <TriangleAlert size={28} />
            )}
          </span>
          <h2 className="text-lg font-bold">
            {error.notFound
              ? "Product not found"
              : "Could not load the product"}
          </h2>
          <p className="text-sm text-base-content/70">
            {error.notFound
              ? "It does not exist, or it is not yours."
              : error.message}
          </p>
          <Link
            href="/dashboard/seller/products"
            className="btn btn-primary btn-sm"
          >
            Back to my products
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-72 w-full" />
        <div className="skeleton h-40 w-full" />
      </div>
    );
  }

  const facts = [
    { label: "Category", value: product.category },
    { label: "File type", value: product.fileType },
    { label: "File size", value: formatBytes(product.fileSize) },
    { label: "Regular price", value: formatPrice(product.price) },
    {
      label: "Discount price",
      value: product.discountPrice
        ? formatPrice(product.discountPrice)
        : "None",
    },
    { label: "Sales", value: String(product.totalSales) },
    { label: "Created", value: formatDate(product.createdAt) },
    { label: "Last updated", value: formatDate(product.updatedAt) },
  ];

  return (
    <div className="space-y-6">
      {product.status === "rejected" && (
        <div role="alert" className="alert alert-error alert-soft">
          <TriangleAlert size={20} />
          <div>
            <p className="font-bold">Rejected by an admin</p>
            <p className="text-sm">Reason: {product.rejectionReason}</p>
          </div>
        </div>
      )}
      {product.status === "pending" && (
        <div role="alert" className="alert alert-warning alert-soft text-sm">
          This product is waiting for admin approval. It is not visible to
          buyers yet.
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <StatusBadge status={product.status} />
          <h1 className="text-2xl font-extrabold tracking-tight">
            {product.name}
          </h1>
          <p className="text-sm text-base-content/70">
            {product.shortDescription}
          </p>
          <p className="flex items-center gap-1.5 text-sm">
            <Star size={16} className="fill-current text-primary" />
            {product.ratingCount > 0
              ? `${product.ratingAverage.toFixed(1)} (${product.ratingCount} reviews)`
              : "No reviews yet"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/seller/products"
            className="btn btn-ghost btn-sm"
          >
            Back
          </Link>
          {product.status !== "archived" && (
            <Link
              href={`/dashboard/seller/products/${product._id}/edit`}
              className="btn btn-primary btn-sm"
            >
              <Pencil size={16} /> Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[product.thumbnail, ...product.previewImages].map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="aspect-[4/3] overflow-hidden rounded-box border border-base-300 bg-base-300"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={index === 0 ? "Thumbnail" : `Preview ${index}`}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body gap-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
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
              <span key={tag} className="badge badge-soft badge-primary">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body gap-2">
          <h2 className="text-lg font-bold">Description</h2>
          <p className="whitespace-pre-line leading-relaxed text-base-content/80">
            {product.description}
          </p>
        </div>
      </section>
    </div>
  );
}
