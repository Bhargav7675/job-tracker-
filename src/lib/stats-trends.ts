import { db } from "@/lib/db";
import type { DashboardStats } from "@/types";

export interface StatTrend {
  current: number;
  previous: number;
  delta: number;
  percent: number | null;
}

export interface DashboardStatsWithTrends extends DashboardStats {
  trends: {
    totalApplications: StatTrend;
    interviews: StatTrend;
    assessments: StatTrend;
    offers: StatTrend;
    rejections: StatTrend;
    noResponse: StatTrend;
  };
}

function calcTrend(current: number, previous: number): StatTrend {
  const delta = current - previous;
  const percent =
    previous === 0 ? (current > 0 ? 100 : null) : Math.round((delta / previous) * 100);
  return { current, previous, delta, percent };
}

export async function getDashboardStatsWithTrends(
  userId: string
): Promise<DashboardStatsWithTrends> {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const apps = await db.application.findMany({
    where: { userId },
    select: { latestStatus: true, createdAt: true, updatedAt: true },
  });

  const stats: DashboardStats = {
    totalApplications: apps.length,
    rejections: 0,
    assessments: 0,
    interviews: 0,
    positiveResponses: 0,
    noResponse: 0,
    offers: 0,
  };

  const countStatusInWindow = (
    status: (typeof apps)[0]["latestStatus"] | "total",
    start: Date,
    end: Date
  ) => {
    if (status === "total") {
      return apps.filter((a) => a.createdAt >= start && a.createdAt < end).length;
    }
    return apps.filter(
      (a) =>
        a.latestStatus === status &&
        a.updatedAt >= start &&
        a.updatedAt < end
    ).length;
  };

  for (const app of apps) {
    switch (app.latestStatus) {
      case "REJECTED":
        stats.rejections++;
        break;
      case "ASSESSMENT":
        stats.assessments++;
        break;
      case "INTERVIEW":
        stats.interviews++;
        break;
      case "FOLLOW_UP":
        stats.positiveResponses++;
        break;
      case "NO_RESPONSE":
        stats.noResponse++;
        break;
      case "OFFER":
        stats.offers++;
        break;
    }
  }

  return {
    ...stats,
    trends: {
      totalApplications: calcTrend(
        countStatusInWindow("total", weekAgo, now),
        countStatusInWindow("total", twoWeeksAgo, weekAgo)
      ),
      interviews: calcTrend(
        countStatusInWindow("INTERVIEW", weekAgo, now),
        countStatusInWindow("INTERVIEW", twoWeeksAgo, weekAgo)
      ),
      assessments: calcTrend(
        countStatusInWindow("ASSESSMENT", weekAgo, now),
        countStatusInWindow("ASSESSMENT", twoWeeksAgo, weekAgo)
      ),
      offers: calcTrend(
        countStatusInWindow("OFFER", weekAgo, now),
        countStatusInWindow("OFFER", twoWeeksAgo, weekAgo)
      ),
      rejections: calcTrend(
        countStatusInWindow("REJECTED", weekAgo, now),
        countStatusInWindow("REJECTED", twoWeeksAgo, weekAgo)
      ),
      noResponse: calcTrend(
        countStatusInWindow("NO_RESPONSE", weekAgo, now),
        countStatusInWindow("NO_RESPONSE", twoWeeksAgo, weekAgo)
      ),
    },
  };
}
