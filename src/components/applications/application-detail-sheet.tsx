"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { HealthBadge } from "@/components/ui/health-badge";
import { CompanyLogo } from "@/components/ui/company-logo";
import { Button } from "@/components/ui/button";
import { formatDate, decodeHtmlEntities } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ApplicationDetail {
  id: string;
  companyName: string;
  jobTitle: string | null;
  roleId: string | null;
  latestStatus: import("@prisma/client").ApplicationStatus;
  appliedDate: string | null;
  updatedAt: string;
  nextStep: string | null;
  aiSummary: string | null;
  resume?: { fileName: string; name: string | null } | null;
  emails?: { subject: string; sender: string; receivedAt: string }[];
}

interface ApplicationDetailSheetProps {
  applicationId: string | null;
  onClose: () => void;
}

export function ApplicationDetailSheet({
  applicationId,
  onClose,
}: ApplicationDetailSheetProps) {
  const [data, setData] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!applicationId) {
      setData(null);
      return;
    }
    setLoading(true);
    fetch(`/api/applications/${applicationId}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [applicationId]);

  return (
    <DialogPrimitive.Root
      open={!!applicationId}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] w-full flex-col rounded-t-2xl border border-white/10 bg-[#0b0c14] shadow-2xl",
            "sm:inset-y-0 sm:bottom-auto sm:left-auto sm:right-0 sm:max-h-none sm:max-w-md sm:rounded-none sm:border-l sm:border-t-0",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
            "sm:data-[state=closed]:slide-out-to-right sm:data-[state=open]:slide-in-from-right",
            "duration-300 pb-[env(safe-area-inset-bottom)]"
          )}
        >
          <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/15 sm:hidden" />
          <div className="flex items-center justify-between border-b border-white/[0.06] p-4 pt-3 sm:pt-4">
            <h2 className="text-sm font-semibold text-zinc-200">
              Application details
            </h2>
            <DialogPrimitive.Close className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/5 hover:text-zinc-200">
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          <div className="app-scroll min-h-0 flex-1 p-4">
            {loading && (
              <div className="space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-white/5" />
                <div className="h-24 animate-pulse rounded-xl bg-white/5" />
              </div>
            )}

            {!loading && data && (
              <div className="space-y-5 animate-fade-in">
                <div className="flex items-start gap-3">
                  <CompanyLogo company={data.companyName} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-zinc-100">
                      {data.jobTitle ?? "Role not specified"}
                    </p>
                    <p className="truncate text-sm text-zinc-500">
                      {data.companyName}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={data.latestStatus} />
                      <HealthBadge
                        latestStatus={data.latestStatus}
                        updatedAt={data.updatedAt}
                        appliedDate={data.appliedDate}
                      />
                    </div>
                  </div>
                </div>

                {data.aiSummary && (
                  <div className="glass-card rounded-xl p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                      AI Summary
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {decodeHtmlEntities(data.aiSummary)}
                    </p>
                  </div>
                )}

                <dl className="space-y-3 text-sm">
                  {data.roleId && (
                    <div>
                      <dt className="text-xs text-zinc-600">Role ID</dt>
                      <dd className="font-mono text-zinc-300">{data.roleId}</dd>
                    </div>
                  )}
                  {data.appliedDate && (
                    <div>
                      <dt className="text-xs text-zinc-600">Applied</dt>
                      <dd className="text-zinc-300">
                        {formatDate(data.appliedDate)}
                      </dd>
                    </div>
                  )}
                  {data.resume && (
                    <div>
                      <dt className="text-xs text-zinc-600">Resume</dt>
                      <dd className="text-zinc-300">
                        {data.resume.name || data.resume.fileName}
                      </dd>
                    </div>
                  )}
                  {data.nextStep && (
                    <div>
                      <dt className="text-xs text-zinc-600">Next step</dt>
                      <dd className="text-zinc-300">
                        {decodeHtmlEntities(data.nextStep)}
                      </dd>
                    </div>
                  )}
                </dl>

                {data.emails && data.emails.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-600">
                      Recent emails
                    </p>
                    <div className="space-y-2">
                      {data.emails.slice(0, 3).map((email, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"
                        >
                          <p className="truncate text-sm text-zinc-300">
                            {email.subject}
                          </p>
                          <p className="mt-1 text-xs text-zinc-600">
                            {formatDate(email.receivedAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {data && (
            <div className="border-t border-white/[0.06] p-4">
              <Button className="w-full" asChild>
                <Link href={`/applications/${data.id}`}>
                  Open full page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
