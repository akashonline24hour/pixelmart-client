"use client";

import Link from "next/link";
import {
  ClipboardCheck,
  Package,
  Percent,
  Receipt,
  Store,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatPrice } from "@/lib/format";
import type { AdminOverviewData } from "@/types/dashboard";
import CategoryDonut from "@/components/dashboard/charts/CategoryDonut";
import MonthlyBars from "@/components/dashboard/charts/MonthlyBars";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";

export default function AdminOverview() {
  const { data, error, reload } =
    useApiData<AdminOverviewData>("/dashboard/admin");

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load the overview"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div key={item} className="skeleton h-32 w-full" />
          ))}
        </div>
        <div className="skeleton h-80 w-full" />
      </div>
    );
  }

  const { stats } = data;
  const pendingTotal = stats.pendingProducts + stats.pendingSellerApplications;

  return (
    <div className="space-y-6">
      {pendingTotal > 0 && (
        <div role="alert" className="alert alert-warning alert-soft">
          <ClipboardCheck size={20} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-bold">Waiting for your review:</span>
            {stats.pendingProducts > 0 && (
              <Link
                href="/dashboard/admin/products"
                className="link font-semibold"
              >
                {stats.pendingProducts}{" "}
                {stats.pendingProducts === 1 ? "product" : "products"}
              </Link>
            )}
            {stats.pendingSellerApplications > 0 && (
              <Link
                href="/dashboard/admin/sellers"
                className="link font-semibold"
              >
                {stats.pendingSellerApplications} seller{" "}
                {stats.pendingSellerApplications === 1
                  ? "application"
                  : "applications"}
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total users"
          value={String(stats.totalUsers)}
          hint={`${stats.admins} admin${stats.admins === 1 ? "" : "s"}`}
        />
        <StatCard icon={Store} label="Sellers" value={String(stats.sellers)} />
        <StatCard
          icon={UserRound}
          label="Buyers"
          value={String(stats.buyers)}
        />
        <StatCard
          icon={Package}
          label="Total products"
          value={String(stats.totalProducts)}
        />
        <StatCard
          icon={ClipboardCheck}
          label="Pending approvals"
          value={String(pendingTotal)}
          hint={`${stats.pendingProducts} products, ${stats.pendingSellerApplications} sellers`}
        />
        <StatCard
          icon={Receipt}
          label="Total orders"
          value={String(stats.totalOrders)}
          hint={`${stats.paidOrders} paid`}
        />
        <StatCard
          icon={Wallet}
          label="Verified gross revenue"
          value={formatPrice(stats.grossRevenue)}
          hint="Paid orders only"
        />
        <StatCard
          icon={Percent}
          label="Platform earnings"
          value={formatPrice(stats.platformEarnings)}
          hint="10% commission"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Paid orders per month">
          <MonthlyBars data={data.monthly} dataKey="orders" label="Orders" />
        </Panel>
        <Panel title="Revenue per month">
          <MonthlyBars
            data={data.monthly}
            dataKey="revenue"
            label="Revenue"
            money
            color="var(--color-secondary)"
          />
        </Panel>
        <Panel title="New users per month">
          <MonthlyBars
            data={data.registrations}
            dataKey="users"
            label="New users"
            color="var(--color-info)"
          />
        </Panel>
        <Panel title="Approved products by category">
          {data.categories.length === 0 ? (
            <p className="text-sm text-base-content/70">
              The chart appears once products are approved.
            </p>
          ) : (
            <CategoryDonut data={data.categories} />
          )}
        </Panel>
      </div>
    </div>
  );
}
