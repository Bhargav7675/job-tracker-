"use client";

import { useEffect, useMemo, useState } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import { getThemeOption } from "@/lib/theme";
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
import {
  buildApplicationsChartData,
  calcWeekOverWeekDelta,
  type ChartTimeRange,
} from "@/lib/chart-data";
import { cn } from "@/lib/utils";

interface ApplicationsChartProps {
  applications: {
    appliedDate: string | null;
    createdAt: string;
  }[];
}

const RANGES: { key: ChartTimeRange; label: string }[] = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "all", label: "All" },
];

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
                <div className="rounded-xl border border-violet-500/25 bg-[#0d1117]/95 px-3 py-2 shadow-xl backdrop-blur-sm">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="text-lg font-bold text-violet-400">
        {payload[0].value}{" "}
        <span className="text-xs font-normal text-zinc-500">applications</span>
      </p>
    </div>
  );
}

export function ApplicationsChart({ applications }: ApplicationsChartProps) {
  const { theme } = useTheme();
  const colors = getThemeOption(theme).vars;
  const [range, setRange] = useState<ChartTimeRange>("30d");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const chartData = useMemo(
    () => buildApplicationsChartData(applications, range),
    [applications, range]
  );

  const wow = useMemo(
    () => calcWeekOverWeekDelta(applications),
    [applications]
  );

  const total = chartData.reduce((s, d) => s + d.applications, 0);
  const peak = Math.max(...chartData.map((d) => d.applications), 1);

  return (
    <Card
      className={cn(
        "glass-card h-full chart-enter",
        mounted && "chart-enter-active"
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Applications Over Time</CardTitle>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <p className="text-sm text-zinc-500">
                {total} in selected period
              </p>
              {wow.percent !== null && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1",
                    wow.delta > 0 &&
                      "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
                    wow.delta < 0 &&
                      "bg-red-500/10 text-red-400 ring-red-500/20",
                    wow.delta === 0 &&
                      "bg-zinc-500/10 text-zinc-500 ring-zinc-500/20"
                  )}
                >
                  {wow.delta > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : wow.delta < 0 ? (
                    <TrendingDown className="h-3 w-3" />
                  ) : (
                    <Minus className="h-3 w-3" />
                  )}
                  {wow.delta > 0 ? "+" : ""}
                  {wow.percent}% vs last week
                </span>
              )}
            </div>
          </div>

          <div className="flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  setRange(r.key);
                  setActiveIndex(null);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  range === r.key
                    ? "bg-violet-600 text-white shadow-sm shadow-violet-600/30"
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              onMouseMove={(state) => {
                if (state?.activeTooltipIndex != null) {
                  setActiveIndex(Number(state.activeTooltipIndex));
                }
              }}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.brand500} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={colors.brand500} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={colors.brand600} />
                  <stop offset="50%" stopColor={colors.brand400} />
                  <stop offset="100%" stopColor={colors.brand300} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 11 }}
                dy={8}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 11 }}
                allowDecimals={false}
                domain={[0, Math.ceil(peak * 1.15)]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="applications"
                stroke="url(#lineGradient)"
                strokeWidth={activeIndex != null ? 3 : 2}
                fill="url(#areaGradient)"
                isAnimationActive
                animationDuration={800}
                animationEasing="ease-out"
                dot={(props) => {
                  const { cx, cy, index } = props;
                  if (cx == null || cy == null) return <g key={index} />;
                  const highlighted =
                    activeIndex === null || activeIndex === index;
                  return (
                    <circle
                      key={index}
                      cx={cx}
                      cy={cy}
                      r={highlighted ? 4 : 2}
                      fill={highlighted ? colors.brand500 : "#3f3f46"}
                      stroke={highlighted ? colors.brand300 : "transparent"}
                      strokeWidth={2}
                    />
                  );
                }}
                activeDot={{
                  r: 6,
                  fill: colors.brand500,
                  stroke: colors.brand300,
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
