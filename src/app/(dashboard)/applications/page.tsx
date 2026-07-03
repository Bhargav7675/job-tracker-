import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ApplicationStatus, Prisma } from "@prisma/client";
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

  const [applications, companyRows] = await Promise.all([
    db.application.findMany({
      where,
      include: { resume: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.application.findMany({
      where: { userId: session.user.id },
      select: { companyName: true },
      distinct: ["companyName"],
      orderBy: { companyName: "asc" },
    }),
  ]);

  const companies = companyRows.map((c) => c.companyName);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            Applications
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {applications.length} application
            {applications.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        <Button asChild>
          <Link href="/applications/new">
            <Plus className="h-4 w-4" />
            Add manually
          </Link>
        </Button>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <ApplicationsTable applications={applications} companies={companies} />
      </Suspense>
    </div>
  );
}
