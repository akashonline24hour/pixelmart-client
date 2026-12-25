"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  Star,
  Wallet,
  XCircle,
} from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatPrice } from "@/lib/format";
import type { SellerOverviewData } from "@/types/dashboard";
import MonthlyBars from "@/components/dashboard/charts/MonthlyBars";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";

export default function SellerOverview() {
  const { data, error, reload } =
    useApiData<SellerOverviewData>("/dashboard/seller");

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load your overview"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-32 w-full" />
          ))}
        </div>
        <div className="skeleton h-80 w-full" />
      </div>
    );
  }

  const { stats } = data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Package}
          label="Total products"
          value={String(stats.totalProducts)}
        />
        <StatCard
          icon={CheckCircle2}
          label="Approved"
          value={String(stats.approved)}
        />
        <StatCard
          icon={Clock}
          label="Pending approval"
          value={String(stats.pending)}
        />
        <StatCard
          icon={XCircle}
          label="Rejected"
          value={String(stats.rejected)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={ShoppingBag}
          label="Total sales"
          value={String(stats.totalSales)}
          hint={`${formatPrice(stats.grossSales)} gross`}
        />
        <StatCard
          icon={Wallet}
          label="Estimated earnings"
          value={formatPrice(stats.estimatedEarnings)}
          hint="Your 90% share of paid sales"
        />
        <StatCard
          icon={Star}
          label="Average rating"
          value={stats.reviewCount ? stats.averageRating.toFixed(1) : "-"}
          hint={`${stats.reviewCount} ${stats.reviewCount === 1 ? "review" : "reviews"}`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Sales per month">
          <MonthlyBars data={data.monthly} dataKey="sales" label="Sales" />
        </Panel>
        <Panel title="Earnings per month">
          <MonthlyBars
            data={data.monthly}
            dataKey="earnings"
            label="Earnings"
            money
            color="var(--color-secondary)"
          />
        </Panel>
      </div>

      <Panel
        title="Best-selling products"
        action={
          <Link
            href="/dashboard/seller/products"
            className="link text-sm font-semibold text-primary"
          >
            My products
          </Link>
        }
      >
        {data.bestSellers.length === 0 ? (
          <p className="text-sm text-base-content/70">
            No sales yet. Your best sellers will be listed here.
          </p>
        ) : (
          <ol className="divide-y divide-base-300">
            {data.bestSellers.map((item, index) => (
              <li key={item.productId} className="flex items-center gap-3 py-3">
                <span className="w-6 text-center text-sm font-extrabold text-base-content/50">
                  {index + 1}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-lg bg-base-300 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="block truncate text-sm font-semibold hover:text-primary"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-base-content/60">
                    {item.sales} {item.sales === 1 ? "sale" : "sales"}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold">
                  {formatPrice(item.earnings)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
