import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CompanyLogo } from "@/components/ui/company-logo";
import { ApplicationTimeline } from "@/components/dashboard/application-timeline";
import { ResumeSelector } from "@/components/dashboard/resume-selector";
import { AiSummaryCard } from "@/components/applications/ai-summary-card";
import { EmailPreview } from "@/components/application/email-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
      emails: { orderBy: { receivedAt: "asc" } },
    },
  });

  if (!application) {
    notFound();
  }

  const resumes = await db.resume.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const latestEmail = application.emails[application.emails.length - 1];
  const showCta = application.latestStatus === "ASSESSMENT";

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/applications"
          className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <CompanyLogo company={application.companyName} size="lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl font-semibold text-zinc-100 lg:text-2xl">
                {application.jobTitle ?? "Role not specified"}
              </h1>
              <StatusBadge status={application.latestStatus} />
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {application.companyName}
              {application.roleId && ` · ${application.roleId}`}
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="bg-[#12141f]">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="emails">Emails</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {application.aiSummary && (
                <AiSummaryCard
                  summary={application.aiSummary}
                  confidenceScore={application.confidenceScore}
                  nextStep={application.nextStep}
                  deadline={application.deadline}
                />
              )}
              <ApplicationTimeline emails={application.emails} />
            </div>
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Application Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InfoRow label="Company" value={application.companyName} />
                  <InfoRow
                    label="Role"
                    value={application.jobTitle ?? "—"}
                  />
                  <InfoRow label="Role ID" value={application.roleId ?? "—"} />
                  <InfoRow
                    label="Applied Date"
                    value={formatDate(application.appliedDate)}
                  />
                  <InfoRow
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
                  <CardTitle>Resume Used</CardTitle>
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
          </div>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-zinc-500">
                No notes yet. Add notes to track your interview prep and
                follow-ups.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardContent className="p-6">
              {application.resume ? (
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-violet-400" />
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-zinc-200">{value}</p>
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
