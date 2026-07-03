"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import type { Application, ApplicationStatus, Resume } from "@prisma/client";
import { Search } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { formatDate } from "@/lib/utils";
import { APPLICATION_STATUS_LABELS } from "@/types";

type ApplicationWithResume = Application & { resume: Resume | null };

interface ApplicationsTableProps {
  applications: ApplicationWithResume[];
  companies: string[];
}

export function ApplicationsTable({
  applications,
  companies,
}: ApplicationsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [company, setCompany] = useState(searchParams.get("company") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [resumeFilter, setResumeFilter] = useState(
    searchParams.get("resume") ?? ""
  );

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (company) params.set("company", company);
    if (status) params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (resumeFilter) params.set("resume", resumeFilter);
    startTransition(() => {
      router.push(`/applications?${params.toString()}`);
    });
  }, [company, status, dateFrom, resumeFilter, router]);

  const clearFilters = () => {
    setCompany("");
    setStatus("");
    setDateFrom("");
    setResumeFilter("");
    startTransition(() => router.push("/applications"));
  };

  if (applications.length === 0 && !searchParams.toString()) {
    return (
      <EmptyState
        title="No applications yet"
        description="Connect your Gmail and sync to automatically discover job applications from your inbox."
        actionLabel="Go to Settings"
        onAction={() => router.push("/settings")}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Company
              </label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
              >
                <option value="">All companies</option>
                {companies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
              >
                <option value="">All statuses</option>
                {(
                  Object.keys(APPLICATION_STATUS_LABELS) as ApplicationStatus[]
                ).map((s) => (
                  <option key={s} value={s}>
                    {APPLICATION_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Applied after
              </label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Resume
              </label>
              <select
                value={resumeFilter}
                onChange={(e) => setResumeFilter(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
              >
                <option value="">All resumes</option>
                <option value="assigned">Has resume</option>
                <option value="unassigned">No resume</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={applyFilters} disabled={isPending} className="flex-1">
                <Search className="h-4 w-4" />
                Apply
              </Button>
              <Button variant="outline" onClick={clearFilters}>
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-white/[0.06] text-left text-xs font-medium uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-3">Company</th>
                  <th className="hidden px-6 py-3 sm:table-cell">Role</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="hidden px-6 py-3 md:table-cell">Applied</th>
                  <th className="hidden px-6 py-3 lg:table-cell">Resume</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">
                      No applications match your filters.
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr
                      key={app.id}
                      className="group transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-4 font-medium text-zinc-200">
                        {app.companyName}
                      </td>
                      <td className="hidden px-6 py-4 text-zinc-400 sm:table-cell">
                        {app.jobTitle ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.latestStatus} />
                      </td>
                      <td className="hidden px-6 py-4 text-zinc-500 md:table-cell">
                        {formatDate(app.appliedDate)}
                      </td>
                      <td className="hidden px-6 py-4 text-zinc-500 lg:table-cell">
                        {app.resume?.fileName ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/applications/${app.id}`}>Details</Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
