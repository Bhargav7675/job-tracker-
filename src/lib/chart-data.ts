import type { ApplicationStatus } from "@prisma/client";

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  APPLIED: "#3B82F6",
  ASSESSMENT: "#F59E0B",
  INTERVIEW: "#8B5CF6",
  OFFER: "#10B981",
  REJECTED: "#EF4444",
  WITHDRAWN: "#6B7280",
  NO_RESPONSE: "#94A3B8",
  FOLLOW_UP: "#06B6D4",
};

export function buildApplicationsOverTime(
  applications: { appliedDate: Date | null; createdAt: Date }[]
) {
  const monthMap = new Map<
    string,
    { month: string; applications: number; sortKey: string }
  >();
  const formatter = new Intl.DateTimeFormat("en-US", { month: "short" });

  for (const app of applications) {
    const date = app.appliedDate ?? app.createdAt;
    const sortKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, "0")}`;
    const existing = monthMap.get(sortKey);
    if (existing) {
      existing.applications += 1;
    } else {
      monthMap.set(sortKey, {
        month: formatter.format(date),
        applications: 1,
        sortKey,
      });
    }
  }

  return Array.from(monthMap.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .slice(-7)
    .map(({ month, applications }) => ({ month, applications }));
}

export function buildStatusDistribution(
  applications: { latestStatus: ApplicationStatus }[]
) {
  const counts = new Map<ApplicationStatus, number>();

  for (const app of applications) {
    counts.set(app.latestStatus, (counts.get(app.latestStatus) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([prismaStatus, count]) => ({
    prismaStatus,
    count,
    fill: STATUS_COLORS[prismaStatus],
  }));
}
