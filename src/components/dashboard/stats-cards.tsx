import {
  Briefcase,
  CalendarCheck,
  ClipboardList,
  Gift,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import type { DashboardStats } from "@/types";
import type { DashboardStatsWithTrends } from "@/lib/stats-trends";
import { cn } from "@/lib/utils";

const kpiConfig = [
  {
    key: "totalApplications" as const,
    trendKey: "totalApplications" as const,
    label: "Total Applications",
    icon: Briefcase,
    color: "text-violet-400",
    bg: "bg-violet-500/12",
    ring: "ring-violet-500/20",
  },
  {
    key: "interviews" as const,
    trendKey: "interviews" as const,
    label: "Interviews",
    icon: CalendarCheck,
    color: "text-blue-400",
    bg: "bg-blue-500/12",
    ring: "ring-blue-500/20",
  },
  {
    key: "assessments" as const,
    trendKey: "assessments" as const,
    label: "Assessments",
    icon: ClipboardList,
    color: "text-amber-400",
    bg: "bg-amber-500/12",
    ring: "ring-amber-500/20",
  },
  {
    key: "offers" as const,
    trendKey: "offers" as const,
    label: "Offers / Next Step",
    icon: Gift,
    color: "text-emerald-400",
    bg: "bg-emerald-500/12",
    ring: "ring-emerald-500/20",
  },
  {
    key: "rejections" as const,
    trendKey: "rejections" as const,
    label: "Rejections",
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/12",
    ring: "ring-red-500/20",
  },
  {
    key: "noResponse" as const,
    trendKey: "noResponse" as const,
    label: "No Response",
    icon: Clock,
    color: "text-zinc-400",
    bg: "bg-zinc-500/12",
    ring: "ring-zinc-500/20",
  },
];

function TrendBadge({
  percent,
  delta,
}: {
  percent: number | null;
  delta: number;
}) {
  if (percent === null && delta === 0) {
    return (
      <span className="flex items-center gap-0.5 text-[10px] text-zinc-600">
        <Minus className="h-3 w-3" />
        No change
      </span>
    );
  }

  const positive = delta > 0;
  const negative = delta < 0;
  const Icon = positive ? TrendingUp : negative ? TrendingDown : Minus;

  return (
    <span
      className={cn(
        "flex items-center gap-0.5 text-[10px] font-medium",
        positive && "text-emerald-400",
        negative && "text-red-400",
        !positive && !negative && "text-zinc-600"
      )}
    >
      <Icon className="h-3 w-3" />
      {percent !== null ? `${positive ? "+" : ""}${percent}%` : `${delta}`}
      <span className="text-zinc-600 font-normal">vs last week</span>
    </span>
  );
}

export function StatsCards({
  stats,
  trends,
}: {
  stats: DashboardStats;
  trends?: DashboardStatsWithTrends["trends"];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6 animate-fade-in">
      {kpiConfig.map((kpi, i) => {
        const trend = trends?.[kpi.trendKey];
        return (
          <Card
            key={kpi.key}
            className="card-hover group overflow-hidden glass-card"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <CardContent className="relative p-4 sm:p-5">
              <div
                className={cn(
                  "mb-3 flex h-10 w-10 items-center justify-center rounded-xl ring-1",
                  kpi.bg,
                  kpi.ring
                )}
              >
                <kpi.icon className={cn("h-4 w-4", kpi.color)} />
              </div>
              <p className="mb-1 text-xs font-medium text-zinc-500">
                {kpi.label}
              </p>
              <p className="text-2xl font-bold tracking-tight kpi-value sm:text-3xl">
                <CountUp value={stats[kpi.key]} />
              </p>
              {trend && (
                <div className="mt-2">
                  <TrendBadge percent={trend.percent} delta={trend.delta} />
                </div>
              )}
              <div
                className={cn(
                  "pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity group-hover:opacity-100",
                  kpi.bg
                )}
              />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
