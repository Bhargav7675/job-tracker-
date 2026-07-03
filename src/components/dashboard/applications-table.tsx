"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { formatDate } from "@/lib/utils";
import type { Application, ApplicationStatus, Resume, ApplicationEmail } from "@prisma/client";
import { ChevronRight, LayoutGrid, List, Search, SlidersHorizontal } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CompanyLogo } from "@/components/ui/company-logo";
import { ApplicationDetailSheet } from "@/components/applications/application-detail-sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { APPLICATION_STATUS_LABELS } from "@/types";
import { cn } from "@/lib/utils";

type ApplicationWithResume = Application & {
  resume: Resume | null;
  emails?: Pick<ApplicationEmail, "receivedAt">[];
};

interface ApplicationsTableProps {
  applications: ApplicationWithResume[];
  companies: string[];
}

const DENSITY_KEY = "trackora_table_density";

export function ApplicationsTable({
  applications,
  companies,
}: ApplicationsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dense, setDense] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [company, setCompany] = useState(searchParams.get("company") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [resumeFilter, setResumeFilter] = useState(
    searchParams.get("resume") ?? ""
  );

  const hasActiveFilters = !!(company || status || dateFrom || resumeFilter);

  useEffect(() => {
    setDense(localStorage.getItem(DENSITY_KEY) === "dense");
  }, []);

  const toggleDensity = () => {
    const next = !dense;
    setDense(next);
    localStorage.setItem(DENSITY_KEY, next ? "dense" : "comfortable");
  };

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (company) params.set("company", company);
    if (status) params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (resumeFilter) params.set("resume", resumeFilter);
    startTransition(() => {
      router.push(`/applications?${params.toString()}`);
    });
    setFiltersOpen(false);
  }, [company, status, dateFrom, resumeFilter, router]);

  const clearFilters = () => {
    setCompany("");
    setStatus("");
    setDateFrom("");
    setResumeFilter("");
    startTransition(() => router.push("/applications"));
    setFiltersOpen(false);
  };

  const rowPad = dense ? "py-2" : "py-4";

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
    <div className="w-full min-w-0 space-y-4 animate-fade-in">
      {/* Mobile filter toggle */}
      <div className="flex items-center gap-2 md:hidden">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => setFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="ml-1 rounded-full bg-violet-500/20 px-1.5 text-[10px] text-violet-300">
              On
            </span>
          )}
        </Button>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear
          </Button>
        )}
      </div>

      <Card
        className={cn(
          "glass-card min-w-0",
          !filtersOpen && "hidden md:block"
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Filters</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleDensity}
            className="hidden md:inline-flex"
          >
            {dense ? (
              <>
                <List className="h-4 w-4" />
                Comfortable
              </>
            ) : (
              <>
                <LayoutGrid className="h-4 w-4" />
                Dense
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Company
              </label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="flex h-10 w-full min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
              >
                <option value="">All companies</option>
                {companies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex h-10 w-full min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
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
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Applied after
              </label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Resume
              </label>
              <select
                value={resumeFilter}
                onChange={(e) => setResumeFilter(e.target.value)}
                className="flex h-10 w-full min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
              >
                <option value="">All resumes</option>
                <option value="assigned">Has resume</option>
                <option value="unassigned">No resume</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button
                onClick={applyFilters}
                disabled={isPending}
                className="flex-1"
              >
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

      {/* Mobile card list */}
      <div className="space-y-2 md:hidden">
        {applications.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="py-10 text-center text-sm text-zinc-500">
              No applications match your filters.
            </CardContent>
          </Card>
        ) : (
          applications.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setSelectedId(app.id)}
              className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-left transition-colors active:bg-white/[0.04]"
            >
              <CompanyLogo company={app.companyName} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate font-medium text-zinc-100">
                    {app.companyName}
                  </p>
                  <StatusBadge status={app.latestStatus} />
                </div>
                <p className="mt-0.5 truncate text-sm text-zinc-500">
                  {app.jobTitle ?? "Role not specified"}
                </p>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-600">
                  <span>{formatDate(app.appliedDate)}</span>
                  {app.roleId && (
                    <>
                      <span>·</span>
                      <span className="truncate font-mono">{app.roleId}</span>
                    </>
                  )}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-600" />
            </button>
          ))
        )}
      </div>

      {/* Desktop table */}
      <Card className="glass-card hidden min-w-0 md:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-white/[0.06] text-left text-xs font-medium uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Applied Date</th>
                  <th className="px-6 py-3">Role ID</th>
                  <th className="hidden px-6 py-3 lg:table-cell">Resume Used</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {applications.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-zinc-500"
                    >
                      No applications match your filters.
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr
                      key={app.id}
                      className="group cursor-pointer transition-colors hover:bg-white/[0.02]"
                      onClick={() => setSelectedId(app.id)}
                    >
                      <td className={cn("px-6", rowPad)}>
                        <div className="flex items-center gap-3">
                          <CompanyLogo company={app.companyName} size="sm" />
                          <span className="font-medium text-zinc-200">
                            {app.companyName}
                          </span>
                        </div>
                      </td>
                      <td className={cn("px-6 text-zinc-400", rowPad)}>
                        <div className="max-w-[180px] truncate">
                          {app.jobTitle ?? "—"}
                        </div>
                      </td>
                      <td className={cn("px-6 text-zinc-500", rowPad)}>
                        {formatDate(app.appliedDate)}
                      </td>
                      <td
                        className={cn(
                          "px-6 font-mono text-xs text-zinc-500",
                          rowPad
                        )}
                      >
                        {app.roleId ?? "—"}
                      </td>
                      <td
                        className={cn(
                          "hidden px-6 text-zinc-500 lg:table-cell",
                          rowPad
                        )}
                      >
                        {app.resume?.name || app.resume?.fileName || (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                      <td className={cn("px-6", rowPad)}>
                        <StatusBadge status={app.latestStatus} />
                      </td>
                      <td className={cn("px-6 text-right", rowPad)}>
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          onClick={(e) => e.stopPropagation()}
                        >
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

      <ApplicationDetailSheet
        applicationId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
