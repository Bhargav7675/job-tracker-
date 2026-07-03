import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ApplicationStatus, Prisma } from "@prisma/client";
import {
  applicationLatestEmailInclude,
  sortApplicationsByLatestActivity,
} from "@/lib/applications";
import { ApplicationsTable } from "@/components/dashboard/applications-table";
import { TableSkeleton } from "@/components/dashboard/loading-state";

interface PageProps {
  searchParams: Promise<{
    company?: string;
    status?: string;
    dateFrom?: string;
    resume?: string;
  }>;
}

export default async function ApplicationsPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const params = await searchParams;

  const where: Prisma.ApplicationWhereInput = {
    userId: session.user.id,
    ...(params.company && {
      companyName: { equals: params.company, mode: "insensitive" },
    }),
    ...(params.status && {
      latestStatus: params.status as ApplicationStatus,
    }),
    ...(params.dateFrom && {
      appliedDate: { gte: new Date(params.dateFrom) },
    }),
    ...(params.resume === "assigned" && { resumeId: { not: null } }),
    ...(params.resume === "unassigned" && { resumeId: null }),
  };

  const [applicationsRaw, companyRows] = await Promise.all([
    db.application.findMany({
      where,
      include: { resume: true, ...applicationLatestEmailInclude },
    }),
    db.application.findMany({
      where: { userId: session.user.id },
      select: { companyName: true },
      distinct: ["companyName"],
      orderBy: { companyName: "asc" },
    }),
  ]);

  const applications = sortApplicationsByLatestActivity(applicationsRaw);

  const companies = companyRows.map((c) => c.companyName);

  return (
    <div className="w-full min-w-0 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            Applications
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            {applications.length} tracked
          </p>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link href="/applications/new">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add manually</span>
            <span className="sm:hidden">Add</span>
          </Link>
        </Button>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <ApplicationsTable applications={applications} companies={companies} />
      </Suspense>
    </div>
  );
}
