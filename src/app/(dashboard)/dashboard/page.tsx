import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { markStaleApplications } from "@/services/applications/aggregate";
import { getDashboardStatsWithTrends } from "@/lib/stats-trends";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ApplicationsChart } from "@/components/dashboard/applications-chart";
import { StatusDonutChart } from "@/components/dashboard/status-donut";
import { DashboardInsightsFeed } from "@/components/dashboard/dashboard-insights-feed";
import { RecentApplicationsTable } from "@/components/dashboard/recent-applications-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { buildStatusDistribution } from "@/lib/chart-data";
import {
  applicationLatestEmailInclude,
  sortApplicationsByLatestActivity,
} from "@/lib/applications";
import { isGmailConnected } from "@/services/gmail/client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  await markStaleApplications(session.user.id);
  const [statsWithTrends, gmailConnected, allApplications, recentApplicationsRaw, recentEmails] =
    await Promise.all([
      getDashboardStatsWithTrends(session.user.id),
      isGmailConnected(session.user.id),
      db.application.findMany({
        where: { userId: session.user.id },
        select: { latestStatus: true, appliedDate: true, createdAt: true },
      }),
      db.application.findMany({
        where: { userId: session.user.id },
        include: { resume: true, ...applicationLatestEmailInclude },
      }),
      db.applicationEmail.findMany({
        where: {
          application: { userId: session.user.id },
          classification: { not: "NOT_RELEVANT" },
        },
        include: {
          application: { select: { companyName: true } },
        },
        orderBy: { receivedAt: "desc" },
        take: 8,
      }),
    ]);

  const statusData = buildStatusDistribution(allApplications);
  const chartApplications = allApplications.map((a) => ({
    appliedDate: a.appliedDate?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
  }));
  const recentApplications = sortApplicationsByLatestActivity(
    recentApplicationsRaw
  );

  const activities = recentEmails
    .filter((e) => e.application)
    .map((e) => ({
      id: e.id,
      companyName: e.application!.companyName,
      subject: e.subject,
      classification: e.classification,
      receivedAt: e.receivedAt,
    }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            Overview
          </h2>
          <p className="mt-1 text-sm text-zinc-500">{BRAND.headline}</p>
        </div>
      </div>

      {!gmailConnected && (
        <Card className="border-amber-500/20 bg-amber-500/5 glass-card">
          <CardContent className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-amber-300">
              Connect Gmail to automatically track your applications.
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings">
                Connect Gmail
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <StatsCards stats={statsWithTrends} trends={statsWithTrends.trends} />

      <ApplicationsChart applications={chartApplications} />

      <div className="flex flex-col gap-4 xl:flex-row xl:gap-6">
        <StatusDonutChart data={statusData} />
        <DashboardInsightsFeed activities={activities} />
      </div>

      <RecentApplicationsTable applications={recentApplications} />
    </div>
  );
}
