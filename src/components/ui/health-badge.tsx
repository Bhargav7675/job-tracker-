import {
  getApplicationHealth,
  HEALTH_LABELS,
  HEALTH_STYLES,
} from "@/lib/application-health";
import type { ApplicationStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

interface HealthBadgeProps {
  latestStatus: ApplicationStatus;
  updatedAt: Date | string;
  appliedDate?: Date | string | null;
  className?: string;
}

export function HealthBadge({
  latestStatus,
  updatedAt,
  appliedDate,
  className,
}: HealthBadgeProps) {
  const health = getApplicationHealth({
    latestStatus,
    updatedAt,
    appliedDate: appliedDate ?? null,
  });

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1",
        HEALTH_STYLES[health],
        className
      )}
    >
      {HEALTH_LABELS[health]}
    </span>
  );
}
