"use client";

import { Percent, TrendingUp, Wallet } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import { formatPrice } from "@/lib/format";
import type { EarningsData } from "@/types/dashboard";
import MonthlyBars from "@/components/dashboard/charts/MonthlyBars";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";

export default function SellerEarnings() {
  const { data, error, reload } = useApiData<EarningsData>(
    "/dashboard/seller/earnings",
  );

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load your earnings"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="skeleton h-32 w-full" />
          ))}
        </div>
        <div className="skeleton h-80 w-full" />
      </div>
    );
  }

  const { totals } = data;
  // Newest month first in the table
  const history = [...data.history].reverse();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={TrendingUp}
          label="Total gross sales"
          value={formatPrice(totals.gross)}
          hint={`${totals.sales} ${totals.sales === 1 ? "sale" : "sales"}`}
        />
        <StatCard
          icon={Percent}
          label="Platform commission"
          value={formatPrice(totals.commission)}
          hint="10% of each sale"
        />
        <StatCard
          icon={Wallet}
          label="Estimated net earnings"
          value={formatPrice(totals.net)}
          hint="90% of each sale"
        />
      </div>

      <Panel title="Net earnings in the last 12 months">
        <MonthlyBars
          data={data.history}
          dataKey="net"
          label="Net earnings"
          money
          color="var(--color-secondary)"
        />
      </Panel>

      <Panel title="Earnings history">
        <p className="mb-3 text-xs text-base-content/60">
          Calculated from verified paid orders. Payouts are not automated.
        </p>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Sales</th>
                <th>Gross</th>
                <th>Commission</th>
                <th>Net</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row) => (
                <tr key={row.key}>
                  <td className="whitespace-nowrap text-sm font-semibold">
                    {row.key}
                  </td>
                  <td className="text-sm">{row.sales}</td>
                  <td className="text-sm">{formatPrice(row.gross)}</td>
                  <td className="text-sm text-base-content/70">
                    -{formatPrice(row.commission)}
                  </td>
                  <td className="text-sm font-bold">{formatPrice(row.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
