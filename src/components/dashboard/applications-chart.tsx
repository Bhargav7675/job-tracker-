"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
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
          { month: "Apr", applications: 0 },
          { month: "May", applications: 0 },
          { month: "Jun", applications: 0 },
        ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle>Applications Over Time</CardTitle>
        <p className="text-sm text-zinc-500">Monthly application volume</p>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#A78BFA" />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 12 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1117",
                  border: "1px solid rgba(139,92,246,0.25)",
                  borderRadius: "12px",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                }}
                labelStyle={{ color: "#A1A1AA", marginBottom: 4 }}
                itemStyle={{ color: "#C4B5FD", fontWeight: 600 }}
                cursor={{ stroke: "rgba(139,92,246,0.3)", strokeWidth: 1 }}
              />
              <Line
                type="monotone"
                dataKey="applications"
                stroke="url(#lineGradient)"
                strokeWidth={2.5}
                dot={{
                  fill: "#0d1117",
                  stroke: "#8B5CF6",
                  strokeWidth: 2,
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                  fill: "#8B5CF6",
                  stroke: "#C4B5FD",
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
