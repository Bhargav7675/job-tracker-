import {
  Briefcase,
  CalendarCheck,
  ClipboardList,
  Gift,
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
    bg: "bg-violet-500/12",
    ring: "ring-violet-500/20",
  },
  {
    key: "interviews" as const,
    label: "Interviews",
    icon: CalendarCheck,
    color: "text-blue-400",
    bg: "bg-blue-500/12",
    ring: "ring-blue-500/20",
  },
  {
    key: "assessments" as const,
    label: "Assessments",
    icon: ClipboardList,
    color: "text-amber-400",
    bg: "bg-amber-500/12",
    ring: "ring-amber-500/20",
  },
  {
    key: "offers" as const,
    label: "Offers / Next Step",
    icon: Gift,
    color: "text-emerald-400",
    bg: "bg-emerald-500/12",
    ring: "ring-emerald-500/20",
  },
  {
    key: "rejections" as const,
    label: "Rejections",
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/12",
    ring: "ring-red-500/20",
  },
  {
    key: "noResponse" as const,
    label: "No Response",
    icon: Clock,
    color: "text-zinc-400",
    bg: "bg-zinc-500/12",
    ring: "ring-zinc-500/20",
  },
];

export function StatsCards({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
      {kpiConfig.map((kpi) => (
        <Card
          key={kpi.key}
          className="card-hover group overflow-hidden"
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
            <p className="mb-1 text-xs font-medium text-zinc-500">{kpi.label}</p>
            <p className="text-2xl font-bold tracking-tight kpi-value sm:text-3xl">
              {stats[kpi.key]}
            </p>
            <div
              className={cn(
                "pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity group-hover:opacity-100",
                kpi.bg
              )}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
