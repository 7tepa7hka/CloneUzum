"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatCompactPrice } from "@/lib/utils";

interface RevenueChartProps {
  data: Array<{ date: string; revenue: number }>;
}

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5B34EB" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#5B34EB" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-ink-100)" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--color-ink-400)" }} tickLine={false} axisLine={false} interval={4} />
        <YAxis tick={{ fontSize: 11, fill: "var(--color-ink-400)" }} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactPrice(v)} width={70} />
        <Tooltip
          formatter={(value: number) => [formatCompactPrice(value), "Выручка"]}
          contentStyle={{ borderRadius: 8, border: "1px solid var(--color-ink-100)", fontSize: 12 }}
        />
        <Area type="monotone" dataKey="revenue" stroke="#5B34EB" strokeWidth={2} fill="url(#revenueGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
