"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Download,
  ShoppingBag,
  Star,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { downloadProduct } from "@/lib/downloads";
import { formatDate, formatPrice } from "@/lib/format";
import type { BuyerOverviewData } from "@/types/dashboard";
import MonthlyBars from "@/components/dashboard/charts/MonthlyBars";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";

export default function BuyerOverview() {
  const [data, setData] = useState<BuyerOverviewData | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    apiFetch<BuyerOverviewData>("/dashboard/buyer")
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load your overview",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (error && !data) {
    return (
      <div className="card mx-auto max-w-md border border-error/30 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
            <TriangleAlert size={28} />
          </span>
          <h2 className="text-lg font-bold">Could not load your overview</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setError("");
              setReloadKey((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      </div>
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
          icon={ShoppingBag}
          label="Total purchases"
          value={String(stats.totalPurchases)}
        />
        <StatCard
          icon={Wallet}
          label="Total spent"
          value={formatPrice(stats.totalSpent)}
        />
        <StatCard
          icon={Download}
          label="Downloadable products"
          value={String(stats.downloadableProducts)}
        />
        <StatCard
          icon={Star}
          label="Reviews written"
          value={String(stats.totalReviews)}
        />
      </div>

      <Panel title="Spending in the last 6 months">
        <MonthlyBars
          data={data.monthlySpending}
          dataKey="spent"
          label="Spent"
          money
        />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title="Recent purchases"
          action={
            <Link
              href="/dashboard/buyer/purchases"
              className="link text-sm font-semibold text-primary"
            >
              View all
            </Link>
          }
        >
          {data.recentPurchases.length === 0 ? (
            <p className="text-sm text-base-content/70">
              You have not bought anything yet.{" "}
              <Link href="/explore" className="link font-semibold text-primary">
                Explore products
              </Link>
            </p>
          ) : (
            <ul className="divide-y divide-base-300">
              {data.recentPurchases.map((order) => (
                <li
                  key={order._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {order.firstItem}
                      {order.itemCount > 1 && ` +${order.itemCount - 1} more`}
                    </p>
                    <p className="text-xs text-base-content/60">
                      {order.orderNumber} · {formatDate(order.paidAt)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold">
                    {formatPrice(order.total)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recently accessed downloads">
          {data.recentDownloads.length === 0 ? (
            <p className="text-sm text-base-content/70">
              Files you download will be listed here.
            </p>
          ) : (
            <ul className="divide-y divide-base-300">
              {data.recentDownloads.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center gap-3 py-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-lg bg-base-300 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {item.name}
                    </p>
                    <p className="text-xs text-base-content/60">
                      {item.fileType} · {formatDate(item.lastDownloadedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => downloadProduct(item.productId)}
                  >
                    <Download size={14} /> Again
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
