import {
  Briefcase,
  CalendarCheck,
  ClipboardList,
  MessageCircle,
  TrendingDown,
  TrendingUp,
  XCircle,
  Clock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats } from "@/types";
import { cn } from "@/lib/utils";

const kpiConfig = [
  {
    key: "totalApplications" as const,
    label: "Total Applications",
    icon: Briefcase,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    trend: "+12%",
    trendUp: true,
  },
  {
    key: "interviews" as const,
    label: "Interviews",
    icon: CalendarCheck,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    trend: "+8%",
    trendUp: true,
  },
  {
    key: "assessments" as const,
    label: "Assessments",
    icon: ClipboardList,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    trend: "+15%",
    trendUp: true,
  },
  {
    key: "positiveResponses" as const,
    label: "Positive Responses",
    icon: MessageCircle,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    trend: "+3%",
    trendUp: true,
  },
  {
    key: "rejections" as const,
    label: "Rejections",
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/10",
    trend: "-5%",
    trendUp: false,
  },
  {
    key: "noResponse" as const,
    label: "No Response",
    icon: Clock,
    color: "text-zinc-400",
    bg: "bg-zinc-500/10",
    trend: "-2%",
    trendUp: false,
  },
];

export function StatsCards({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-6">
      {kpiConfig.map((kpi) => (
        <Card
          key={kpi.key}
          className="transition-all duration-300 hover:border-white/[0.12]"
        >
          <CardContent className="p-4 sm:p-5">
            <div
              className={cn(
                "mb-3 flex h-9 w-9 items-center justify-center rounded-xl",
                kpi.bg
              )}
            >
              <kpi.icon className={cn("h-4 w-4", kpi.color)} />
            </div>
            <p className="mb-1 text-xs text-zinc-500">{kpi.label}</p>
            <p className="text-2xl font-bold tracking-tight text-zinc-100">
              {stats[kpi.key]}
            </p>
            <div
              className={cn(
                "mt-2 flex items-center gap-1 text-xs font-medium",
                kpi.trendUp ? "text-emerald-400" : "text-red-400"
              )}
            >
              {kpi.trendUp ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {kpi.trend} vs last month
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
