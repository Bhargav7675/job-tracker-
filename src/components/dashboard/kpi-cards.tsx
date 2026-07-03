import {
  Briefcase,
  CalendarCheck,
  ClipboardList,
  Gift,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/lib/types";

interface KpiCardsProps {
  stats: DashboardStats;
}

const KPI_CONFIG = [
  {
    key: "totalApplications" as const,
    label: "Total Applications",
    icon: Briefcase,
    iconColor: "text-violet-400",
    iconBg: "bg-violet-500/15",
    trend: "+12%",
    trendUp: true,
  },
  {
    key: "interviews" as const,
    label: "Interviews",
    icon: CalendarCheck,
    iconColor: "text-blue-400",
    iconBg: "bg-blue-500/15",
    trend: "+8%",
    trendUp: true,
  },
  {
    key: "assessments" as const,
    label: "Assessments",
    icon: ClipboardList,
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/15",
    trend: "+15%",
    trendUp: true,
  },
  {
    key: "offers" as const,
    label: "Offers / Next Step",
    icon: Gift,
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/15",
    trend: "+3%",
    trendUp: true,
  },
  {
    key: "rejections" as const,
    label: "Rejections",
    icon: XCircle,
    iconColor: "text-red-400",
    iconBg: "bg-red-500/15",
    trend: "-5%",
    trendUp: false,
  },
  {
    key: "noResponse" as const,
    label: "No Response",
    icon: Clock,
    iconColor: "text-slate-400",
    iconBg: "bg-slate-500/15",
    trend: "-2%",
    trendUp: false,
  },
];

export function KpiCards({ stats }: KpiCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {KPI_CONFIG.map(
        ({ key, label, icon: Icon, iconColor, iconBg, trend, trendUp }) => (
          <Card key={key} className="hover:border-primary/20 transition-colors">
            <CardContent className="p-4 lg:p-5">
              <div className="flex items-start justify-between mb-3">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    iconBg
                  )}
                >
                  <Icon className={cn("h-4 w-4", iconColor)} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-1">{label}</p>
              <p className="text-2xl font-bold tracking-tight mb-2">
                {stats[key]}
              </p>
              <div
                className={cn(
                  "flex items-center gap-1 text-xs font-medium",
                  trendUp ? "text-emerald-400" : "text-red-400"
                )}
              >
                {trendUp ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {trend} vs last month
              </div>
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
