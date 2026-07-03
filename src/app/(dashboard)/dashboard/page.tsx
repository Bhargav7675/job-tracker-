import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDashboardStats, markStaleApplications } from "@/services/applications/aggregate";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ApplicationsChart } from "@/components/dashboard/applications-chart";
import { StatusDonutChart } from "@/components/dashboard/status-donut";
import { RecentApplicationsTable } from "@/components/dashboard/recent-applications-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  buildApplicationsOverTime,
  buildStatusDistribution,
} from "@/lib/chart-data";
import { isGmailConnected } from "@/services/gmail/client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  await markStaleApplications(session.user.id);
  const [stats, gmailConnected, allApplications, recentApplications] =
    await Promise.all([
      getDashboardStats(session.user.id),
      isGmailConnected(session.user.id),
      db.application.findMany({
        where: { userId: session.user.id },
        select: { latestStatus: true, appliedDate: true, createdAt: true },
      }),
      db.application.findMany({
        where: { userId: session.user.id },
        include: { resume: true },
        orderBy: { updatedAt: "desc" },
        take: 6,
      }),
    ]);

  const chartData = buildApplicationsOverTime(allApplications);
  const statusData = buildStatusDistribution(allApplications);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            Dashboard
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Track your job search at a glance
          </p>
        </div>
      </div>

      {!gmailConnected && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-amber-300">
              Gmail is not connected. Connect to start syncing applications
              automatically.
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

      <StatsCards stats={stats} />

      <div className="flex flex-col gap-4 xl:flex-row xl:gap-6">
        <div className="flex-1">
          <ApplicationsChart data={chartData} />
        </div>
        <StatusDonutChart data={statusData} />
      </div>

      <RecentApplicationsTable applications={recentApplications} />
    </div>
  );
}
