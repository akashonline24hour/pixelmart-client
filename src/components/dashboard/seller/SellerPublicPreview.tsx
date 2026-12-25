"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { Paged, Product } from "@/types/product";
import type { SellerProfile } from "@/types/seller";
import Panel from "@/components/dashboard/Panel";
import ProductCard from "@/components/products/ProductCard";

// How buyers see this seller: the public profile numbers and the approved products
export default function SellerPublicPreview() {
  const { data: session } = authClient.useSession();
  const sellerId = session?.user.id;

  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    if (!sellerId) return;
    let cancelled = false;

    Promise.all([
      apiFetch<SellerProfile>(`/sellers/${sellerId}`, { auth: false }),
      apiFetch<Paged<Product>>(`/sellers/${sellerId}/products?limit=6`, {
        auth: false,
      }),
    ])
      .then(([info, list]) => {
        if (cancelled) return;
        setProfile(info);
        setProducts(list.items);
      })
      .catch(() => {
        if (cancelled) return;
        setProducts([]);
      });

    return () => {
      cancelled = true;
    };
  }, [sellerId]);

  if (!sellerId) return null;

  return (
    <Panel
      title="Your public profile"
      action={
        <Link
          href={`/sellers/${sellerId}`}
          target="_blank"
          className="btn btn-outline btn-sm"
        >
          View public page <ExternalLink size={14} />
        </Link>
      }
    >
      {products === null ? (
        <div className="skeleton h-40 w-full" />
      ) : (
        <div className="space-y-5">
          {profile && (
            <p className="text-sm text-base-content/70">
              {profile.productCount} approved{" "}
              {profile.productCount === 1 ? "product" : "products"} ·{" "}
              {profile.totalSales} sales
            </p>
          )}

          {products.length === 0 ? (
            <p className="text-sm text-base-content/70">
              Your approved products will be listed on your public profile.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}
