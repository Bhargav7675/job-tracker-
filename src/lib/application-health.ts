import type { ApplicationStatus } from "@prisma/client";

export type ApplicationHealth = "active" | "stale" | "needs_followup";

export function getApplicationHealth(app: {
  latestStatus: ApplicationStatus;
  updatedAt: Date | string;
  appliedDate: Date | string | null;
}): ApplicationHealth {
  const updated = new Date(app.updatedAt);
  const daysSince =
    (Date.now() - updated.getTime()) / (1000 * 60 * 60 * 24);

  if (
    app.latestStatus === "APPLIED" &&
    daysSince >= 14
  ) {
    return "needs_followup";
  }

  if (daysSince >= 30 && app.latestStatus === "APPLIED") {
    return "stale";
  }

  if (daysSince < 7) return "active";

  if (
    ["INTERVIEW", "ASSESSMENT", "OFFER", "FOLLOW_UP"].includes(
      app.latestStatus
    )
  ) {
    return "active";
  }

  if (daysSince >= 21) return "stale";

  return "active";
}

export const HEALTH_LABELS: Record<ApplicationHealth, string> = {
  active: "Active",
  stale: "Stale",
  needs_followup: "Follow up",
};

export const HEALTH_STYLES: Record<ApplicationHealth, string> = {
  active: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/25",
  stale: "bg-zinc-500/15 text-zinc-400 ring-zinc-500/25",
  needs_followup: "bg-amber-500/15 text-amber-400 ring-amber-500/25",
};
