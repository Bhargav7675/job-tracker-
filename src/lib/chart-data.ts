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

export type ChartTimeRange = "7d" | "30d" | "90d" | "all";

export interface ApplicationDatePoint {
  appliedDate: Date | string | null;
  createdAt: Date | string;
}

function getAppDate(app: ApplicationDatePoint): Date {
  const raw = app.appliedDate ?? app.createdAt;
  return typeof raw === "string" ? new Date(raw) : raw;
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function formatDayLabel(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatWeekLabel(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatMonthLabel(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short" });
}

export function buildApplicationsChartData(
  applications: ApplicationDatePoint[],
  range: ChartTimeRange
) {
  const now = new Date();
  const msDay = 86400000;

  const rangeDays =
    range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : null;

  const filtered =
    rangeDays == null
      ? applications
      : applications.filter((app) => {
          const d = getAppDate(app);
          return now.getTime() - d.getTime() <= rangeDays * msDay;
        });

  if (range === "7d" || range === "30d") {
    const days = range === "7d" ? 7 : 30;
    const buckets: { label: string; applications: number; sortKey: string }[] =
      [];

    for (let i = days - 1; i >= 0; i--) {
      const day = startOfDay(new Date(now.getTime() - i * msDay));
      const key = day.toISOString().slice(0, 10);
      buckets.push({
        label: formatDayLabel(day),
        applications: 0,
        sortKey: key,
      });
    }

    const bucketMap = new Map(buckets.map((b) => [b.sortKey, b]));
    for (const app of filtered) {
      const key = startOfDay(getAppDate(app)).toISOString().slice(0, 10);
      const bucket = bucketMap.get(key);
      if (bucket) bucket.applications += 1;
    }

    return buckets.map(({ label, applications }) => ({ label, applications }));
  }

  if (range === "90d") {
    const bucketMap = new Map<string, { label: string; applications: number }>();
    for (const app of filtered) {
      const d = getAppDate(app);
      const weekStart = startOfDay(
        new Date(d.getTime() - d.getDay() * msDay)
      );
      const key = weekStart.toISOString().slice(0, 10);
      const existing = bucketMap.get(key);
      if (existing) {
        existing.applications += 1;
      } else {
        bucketMap.set(key, {
          label: formatWeekLabel(weekStart),
          applications: 1,
        });
      }
    }

    return Array.from(bucketMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => ({ label: v.label, applications: v.applications }));
  }

  // all — monthly
  const monthMap = new Map<
    string,
    { label: string; applications: number; sortKey: string }
  >();

  for (const app of filtered) {
    const date = getAppDate(app);
    const sortKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, "0")}`;
    const existing = monthMap.get(sortKey);
    if (existing) {
      existing.applications += 1;
    } else {
      monthMap.set(sortKey, {
        label: formatMonthLabel(date),
        applications: 1,
        sortKey,
      });
    }
  }

  return Array.from(monthMap.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .slice(-12)
    .map(({ label, applications }) => ({ label, applications }));
}

export function calcWeekOverWeekDelta(applications: ApplicationDatePoint[]) {
  const now = Date.now();
  const msWeek = 7 * 86400000;
  const thisWeekStart = now - msWeek;
  const prevWeekStart = now - 2 * msWeek;

  let current = 0;
  let previous = 0;

  for (const app of applications) {
    const t = getAppDate(app).getTime();
    if (t >= thisWeekStart) current++;
    else if (t >= prevWeekStart && t < thisWeekStart) previous++;
  }

  const delta = current - previous;
  const percent =
    previous === 0
      ? current > 0
        ? 100
        : null
      : Math.round((delta / previous) * 100);

  return { current, previous, delta, percent };
}

export function buildStatusDistribution(
  applications: { latestStatus: ApplicationStatus }[]
) {
  const counts = new Map<ApplicationStatus, number>();

  for (const app of applications) {
    counts.set(app.latestStatus, (counts.get(app.latestStatus) ?? 0) + 1);
  }

  const total = applications.length || 1;

  return Array.from(counts.entries())
    .map(([prismaStatus, count]) => ({
      prismaStatus,
      count,
      percent: Math.round((count / total) * 100),
      fill: STATUS_COLORS[prismaStatus],
    }))
    .sort((a, b) => b.count - a.count);
}

/** @deprecated use buildApplicationsChartData */
export function buildApplicationsOverTime(
  applications: ApplicationDatePoint[]
) {
  return buildApplicationsChartData(applications, "all");
}
