"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function MonthlyBars({
  data,
  dataKey,
  label,
  money = false,
  color = "var(--color-primary)",
}: {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  label: string;
  money?: boolean;
  color?: string;
}) {
  const format = (value: number) =>
    money ? `$${value.toFixed(2)}` : String(value);

  return (
    <div className="h-64 w-full text-base-content/60">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -8 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-base-300)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
          />
          <YAxis
            allowDecimals={money}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
            tickFormatter={(value) => (money ? `$${value}` : String(value))}
          />
          <Tooltip
            cursor={{ fill: "var(--color-base-200)" }}
            contentStyle={{
              background: "var(--color-base-100)",
              border: "1px solid var(--color-base-300)",
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value) => [format(Number(value)), label]}
          />
          <Bar
            dataKey={dataKey}
            fill={color}
            radius={[6, 6, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
