"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SearchX, TriangleAlert } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import type { Product } from "@/types/product";
import ProductForm from "@/components/products/ProductForm";

export default function EditProduct({ id }: { id: string }) {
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
        <div className="skeleton h-56 w-full" />
      </div>
    );
  }

  if (product.status === "archived") {
    return (
      <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <h2 className="text-lg font-bold">
            Archived products cannot be edited
          </h2>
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

  // key makes the form start fresh if the seller opens another product
  return <ProductForm key={product._id} product={product} />;
}
