import type { ApplicationStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { APPLICATION_STATUS_LABELS } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<
  ApplicationStatus,
  { variant: "default" | "secondary" | "success" | "warning" | "danger" | "info"; dot: string }
> = {
  APPLIED: { variant: "info", dot: "bg-blue-400" },
  ASSESSMENT: { variant: "warning", dot: "bg-amber-400" },
  INTERVIEW: { variant: "info", dot: "bg-blue-400" },
  OFFER: { variant: "success", dot: "bg-emerald-400" },
  REJECTED: { variant: "danger", dot: "bg-red-400" },
  WITHDRAWN: { variant: "secondary", dot: "bg-zinc-400" },
  NO_RESPONSE: { variant: "secondary", dot: "bg-zinc-500" },
  FOLLOW_UP: { variant: "default", dot: "bg-violet-400" },
};

export function StatusBadge({
  status,
  className,
  showDot = true,
}: {
  status: ApplicationStatus;
  className?: string;
  showDot?: boolean;
}) {
  const style = STATUS_STYLES[status];

  return (
    <Badge variant={style.variant} className={cn("font-medium", className)}>
      {showDot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      )}
      {APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}
