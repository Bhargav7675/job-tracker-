import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/applications/status-badge";
import type { Application } from "@/lib/types";
import { formatDate, formatRelativeDate } from "@/lib/utils";

interface RecentApplicationsProps {
  applications: Application[];
}

export function RecentApplications({ applications }: RecentApplicationsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>Recent Applications</CardTitle>
          <p className="mt-1 text-sm text-zinc-500">
            Latest updates from your job search
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/applications">
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-y border-white/[0.06] text-left text-xs font-medium uppercase tracking-wider text-zinc-500">
                <th className="px-6 py-3">Company</th>
                <th className="hidden px-6 py-3 sm:table-cell">Role</th>
                <th className="px-6 py-3">Status</th>
                <th className="hidden px-6 py-3 md:table-cell">Applied</th>
                <th className="hidden px-6 py-3 lg:table-cell">Updated</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {applications.slice(0, 6).map((app) => (
                <tr
                  key={app.id}
                  className="group transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5">
                        <Building2 className="h-4 w-4 text-zinc-400" />
                      </div>
                      <div>
                        <p className="font-medium text-zinc-200">{app.company}</p>
                        <p className="text-xs text-zinc-500 sm:hidden">
                          {app.jobTitle}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-6 py-4 text-sm text-zinc-400 sm:table-cell">
                    {app.jobTitle}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="hidden px-6 py-4 text-sm text-zinc-500 md:table-cell">
                    {formatDate(app.appliedDate)}
                  </td>
                  <td className="hidden px-6 py-4 text-sm text-zinc-500 lg:table-cell">
                    {formatRelativeDate(app.latestUpdate)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                      asChild
                    >
                      <Link href={`/applications/${app.id}`}>View</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
