"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ApplicationsChartProps {
  data: { month: string; applications: number }[];
}

export function ApplicationsChart({ data }: ApplicationsChartProps) {
  const chartData =
    data.length > 0
      ? data
      : [
          { month: "Jan", applications: 0 },
          { month: "Feb", applications: 0 },
          { month: "Mar", applications: 0 },
        ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle>Applications Over Time</CardTitle>
        <p className="text-sm text-zinc-500">Monthly application volume</p>
      </CardHeader>
      <CardContent>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.05)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 12 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
                }}
                labelStyle={{ color: "#A1A1AA" }}
                itemStyle={{ color: "#C4B5FD" }}
              />
              <Area
                type="monotone"
                dataKey="applications"
                stroke="#8B5CF6"
                strokeWidth={2.5}
                fill="url(#purpleGradient)"
                dot={{ fill: "#8B5CF6", strokeWidth: 0, r: 4 }}
                activeDot={{
                  r: 6,
                  fill: "#A78BFA",
                  stroke: "#8B5CF6",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
