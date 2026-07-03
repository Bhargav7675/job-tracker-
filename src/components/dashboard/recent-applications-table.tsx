import Link from "next/link";
import { ArrowRight, FileText, MoreHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CompanyLogo } from "@/components/ui/company-logo";
import { EmptyState } from "@/components/dashboard/empty-state";
import type { Application, Resume } from "@prisma/client";
import { formatDate } from "@/lib/utils";

type ApplicationWithResume = Application & { resume?: Resume | null };

interface RecentApplicationsTableProps {
  applications: ApplicationWithResume[];
}

export function RecentApplicationsTable({
  applications,
}: RecentApplicationsTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <Card className="hidden md:block">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Recent Applications</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/applications">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {applications.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState
                title="No applications tracked"
                description="Sync your Gmail to automatically discover job applications."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-y border-white/[0.06] text-left text-xs font-medium uppercase tracking-wider text-zinc-500">
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Role ID</th>
                    <th className="px-6 py-3">Applied Date</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Latest Update</th>
                    <th className="px-6 py-3">Resume</th>
                    <th className="w-10 px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {applications.map((app) => (
                    <tr
                      key={app.id}
                      className="group transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/applications/${app.id}`}
                          className="flex items-center gap-3"
                        >
                          <CompanyLogo company={app.companyName} size="sm" />
                          <span className="font-medium text-zinc-200 group-hover:text-violet-300 transition-colors">
                            {app.companyName}
                          </span>
                        </Link>
                      </td>
                      <td className="max-w-[180px] truncate px-6 py-4 text-sm text-zinc-400">
                        {app.jobTitle ?? "—"}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-zinc-500">
                        {app.roleId ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-500">
                        {formatDate(app.appliedDate)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.latestStatus} />
                      </td>
                      <td className="max-w-[200px] truncate px-6 py-4 text-sm text-zinc-500">
                        {app.nextStep ?? app.aiSummary?.slice(0, 60) ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        {app.resume ? (
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                            <FileText className="h-3.5 w-3.5" />
                            <span className="max-w-[120px] truncate">
                              {app.resume.fileName}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-zinc-600 transition-colors hover:text-zinc-300">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mobile List */}
      <div className="space-y-3 md:hidden">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-100">
            Recent Applications
          </h2>
          <Link href="/applications" className="text-sm text-violet-400">
            View all
          </Link>
        </div>
        {applications.length === 0 ? (
          <EmptyState
            title="No applications tracked"
            description="Sync your Gmail to get started."
          />
        ) : (
          applications.map((app) => (
            <Link key={app.id} href={`/applications/${app.id}`}>
              <Card className="transition-colors hover:border-violet-500/20">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <CompanyLogo company={app.companyName} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-zinc-200">
                            {app.companyName}
                          </p>
                          <p className="truncate text-sm text-zinc-500">
                            {app.jobTitle ?? "Role not specified"}
                          </p>
                        </div>
                        <StatusBadge status={app.latestStatus} />
                      </div>
                      <p className="mt-2 text-xs text-zinc-600">
                        Applied {formatDate(app.appliedDate)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </>
  );
}
