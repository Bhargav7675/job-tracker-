import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { ArrowLeft, Calendar, FileText, Hash } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { HealthBadge } from "@/components/ui/health-badge";
import { CompanyLogo } from "@/components/ui/company-logo";
import { ApplicationTimeline } from "@/components/dashboard/application-timeline";
import { ResumeSelector } from "@/components/dashboard/resume-selector";
import { AiSummaryCard } from "@/components/applications/ai-summary-card";
import { EmailPreview } from "@/components/application/email-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EmailStatus } from "@prisma/client";
import { formatDate } from "@/lib/utils";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const { id } = await params;

  const application = await db.application.findFirst({
    where: { id, userId: session.user.id },
    include: {
      resume: true,
      emails: { orderBy: { receivedAt: "desc" } },
    },
  });

  if (!application) {
    notFound();
  }

  const resumes = await db.resume.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const latestEmail = application.emails[0];
  const showCta = application.latestStatus === "ASSESSMENT";

  return (
    <div className="w-full min-w-0 space-y-4 sm:space-y-6">
      <Link
        href="/applications"
        className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-violet-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0d1117]/80 p-4 card-surface sm:p-6">
        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
          <CompanyLogo company={application.companyName} size="md" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold leading-snug tracking-tight text-zinc-100 sm:text-2xl">
              {application.jobTitle ?? "Role not specified"}
            </h1>
            <p className="mt-1 truncate text-sm text-zinc-500">
              {application.companyName}
              {application.roleId && (
                <span className="ml-2 font-mono text-xs text-zinc-600">
                  {application.roleId}
                </span>
              )}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={application.latestStatus} />
              <HealthBadge
                latestStatus={application.latestStatus}
                updatedAt={application.updatedAt}
                appliedDate={application.appliedDate}
              />
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="emails">Emails</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {application.aiSummary ? (
                <AiSummaryCard
                  summary={application.aiSummary}
                  confidenceScore={application.confidenceScore}
                  nextStep={application.nextStep}
                  deadline={application.deadline}
                />
              ) : (
                <Card>
                  <CardContent className="py-10 text-center text-sm text-zinc-500">
                    No AI summary available yet. Sync Gmail to generate insights.
                  </CardContent>
                </Card>
              )}
              <ApplicationTimeline emails={application.emails} />
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Application Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InfoRow
                    icon={Hash}
                    label="Company"
                    value={application.companyName}
                  />
                  <InfoRow
                    icon={FileText}
                    label="Role"
                    value={application.jobTitle ?? "—"}
                  />
                  <InfoRow
                    icon={Hash}
                    label="Role ID"
                    value={application.roleId ?? "—"}
                  />
                  <InfoRow
                    icon={Calendar}
                    label="Applied Date"
                    value={formatDate(application.appliedDate)}
                  />
                  <InfoRow
                    icon={FileText}
                    label="Resume Used"
                    value={application.resume?.fileName ?? "Not assigned"}
                  />
                </CardContent>
              </Card>

              {latestEmail && (
                <EmailPreview
                  email={{
                    id: latestEmail.id,
                    subject: latestEmail.subject,
                    sender: latestEmail.sender,
                    snippet: latestEmail.snippet,
                    date: latestEmail.receivedAt.toISOString(),
                    status: mapEmailStatus(latestEmail.classification),
                  }}
                  showCta={showCta}
                />
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Resume</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResumeSelector
                    applicationId={application.id}
                    resumes={resumes}
                    currentResumeId={application.resumeId}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="timeline">
          <ApplicationTimeline emails={application.emails} />
        </TabsContent>

        <TabsContent value="emails">
          <div className="space-y-4">
            {[...application.emails].reverse().map((email) => (
              <EmailPreview
                key={email.id}
                email={{
                  id: email.id,
                  subject: email.subject,
                  sender: email.sender,
                  snippet: email.snippet,
                  date: email.receivedAt.toISOString(),
                  status: mapEmailStatus(email.classification),
                }}
                showCta={email.classification === "ASSESSMENT"}
              />
            ))}
            {application.emails.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center text-sm text-zinc-500">
                  No emails linked to this application.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardContent className="p-6">
              {application.resume ? (
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-500/25">
                    <FileText className="h-6 w-6 text-violet-400" />
                  </div>
                  <div>
                    <p className="font-medium text-zinc-200">
                      {application.resume.fileName}
                    </p>
                    <p className="text-sm text-zinc-500">
                      Resume used for this application
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-500">
                  No files attached to this application.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
        <Icon className="h-3.5 w-3.5 text-zinc-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="mt-0.5 truncate text-sm font-medium text-zinc-200">
          {value}
        </p>
      </div>
    </div>
  );
}

function mapEmailStatus(
  status: EmailStatus
): import("@/lib/types").ApplicationStatus {
  const map: Record<EmailStatus, import("@/lib/types").ApplicationStatus> = {
    APPLICATION_CONFIRMATION: "Application Confirmation",
    REJECTION: "Rejection",
    ASSESSMENT: "Assessment",
    INTERVIEW: "Interview",
    RECRUITER_POSITIVE_REPLY: "Recruiter Positive Reply",
    OFFER: "Offer",
    FOLLOW_UP_REQUIRED: "Follow-up Required",
    NOT_RELEVANT: "Not Relevant",
  };
  return map[status] ?? "Not Relevant";
}
