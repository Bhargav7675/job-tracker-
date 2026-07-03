import type { ApplicationStatus, EmailStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { APPLICATION_STATUS_LABELS, EMAIL_STATUS_LABELS } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<
  ApplicationStatus,
  { variant: "default" | "secondary" | "success" | "warning" | "danger" | "info" | "cyan" | "muted" | "purple"; dot: string }
> = {
  APPLIED: { variant: "info", dot: "bg-blue-400" },
  ASSESSMENT: { variant: "warning", dot: "bg-amber-400" },
  INTERVIEW: { variant: "purple", dot: "bg-violet-400" },
  OFFER: { variant: "success", dot: "bg-emerald-400" },
  REJECTED: { variant: "danger", dot: "bg-red-400" },
  WITHDRAWN: { variant: "muted", dot: "bg-zinc-500" },
  NO_RESPONSE: { variant: "secondary", dot: "bg-zinc-400" },
  FOLLOW_UP: { variant: "cyan", dot: "bg-cyan-400" },
};

const EMAIL_STATUS_STYLES: Record<
  EmailStatus,
  { variant: "default" | "secondary" | "success" | "warning" | "danger" | "info" | "cyan" | "muted" | "purple"; dot: string }
> = {
  APPLICATION_CONFIRMATION: { variant: "info", dot: "bg-blue-400" },
  REJECTION: { variant: "danger", dot: "bg-red-400" },
  ASSESSMENT: { variant: "warning", dot: "bg-amber-400" },
  INTERVIEW: { variant: "purple", dot: "bg-violet-400" },
  RECRUITER_POSITIVE_REPLY: { variant: "cyan", dot: "bg-cyan-400" },
  OFFER: { variant: "success", dot: "bg-emerald-400" },
  FOLLOW_UP_REQUIRED: { variant: "default", dot: "bg-violet-400" },
  NOT_RELEVANT: { variant: "muted", dot: "bg-zinc-500" },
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

export function EmailStatusBadge({
  status,
  className,
  showDot = true,
}: {
  status: EmailStatus;
  className?: string;
  showDot?: boolean;
}) {
  const style = EMAIL_STATUS_STYLES[status];

  return (
    <Badge variant={style.variant} className={cn("font-medium", className)}>
      {showDot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      )}
      {EMAIL_STATUS_LABELS[status]}
    </Badge>
  );
}
