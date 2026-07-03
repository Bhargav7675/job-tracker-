import { db } from "@/lib/db";
import type { ApplicationStatus, EmailStatus } from "@prisma/client";
import type { ClassificationResult, DashboardStats, ParsedEmail } from "@/types";
import {
  extractCompanyFromSender,
  extractCompanyFromSubject,
} from "@/services/ai/classify";

const STATUS_PRIORITY: Record<ApplicationStatus, number> = {
  APPLIED: 1,
  NO_RESPONSE: 2,
  FOLLOW_UP: 3,
  ASSESSMENT: 4,
  INTERVIEW: 5,
  OFFER: 6,
  REJECTED: 0,
  WITHDRAWN: 0,
};

export function emailStatusToApplicationStatus(
  status: EmailStatus
): ApplicationStatus {
  const map: Record<EmailStatus, ApplicationStatus> = {
    APPLICATION_CONFIRMATION: "APPLIED",
    REJECTION: "REJECTED",
    ASSESSMENT: "ASSESSMENT",
    INTERVIEW: "INTERVIEW",
    RECRUITER_POSITIVE_REPLY: "FOLLOW_UP",
    OFFER: "OFFER",
    FOLLOW_UP_REQUIRED: "FOLLOW_UP",
    NOT_RELEVANT: "APPLIED",
  };
  return map[status];
}

export async function findOrCreateApplication(
  userId: string,
  result: ClassificationResult,
  email: ParsedEmail
) {
  const companyName =
    result.extracted.companyName ??
    extractCompanyFromSubject(email.subject) ??
    extractCompanyFromSender(email.sender) ??
    "Unknown Company";

  const jobTitle = result.extracted.jobTitle;

  const existing = await db.application.findFirst({
    where: {
      userId,
      companyName: { equals: companyName, mode: "insensitive" },
      ...(jobTitle
        ? { jobTitle: { equals: jobTitle, mode: "insensitive" } }
        : { roleId: result.extracted.roleId ?? undefined }),
    },
    orderBy: { updatedAt: "desc" },
  });

  if (existing) return existing;

  const defaultResume = await db.resume.findFirst({
    where: { userId, isDefault: true },
    select: { id: true },
  });

  const fallbackResume =
    defaultResume ??
    (await db.resume.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    }));

  return db.application.create({
    data: {
      userId,
      companyName,
      jobTitle,
      roleId: result.extracted.roleId,
      appliedDate: result.extracted.appliedDate
        ? new Date(result.extracted.appliedDate)
        : email.receivedAt,
      latestStatus: emailStatusToApplicationStatus(result.classification),
      nextStep: result.extracted.nextStep,
      deadline: result.extracted.deadline
        ? new Date(result.extracted.deadline)
        : null,
      aiSummary: result.summary,
      confidenceScore: result.confidenceScore,
      resumeId: fallbackResume?.id ?? null,
    },
  });
}

export async function updateApplicationFromEmail(
  applicationId: string,
  result: ClassificationResult,
  receivedAt: Date
) {
  const application = await db.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) return;

  const newStatus = emailStatusToApplicationStatus(result.classification);
  const shouldUpdateStatus =
    STATUS_PRIORITY[newStatus] >= STATUS_PRIORITY[application.latestStatus];

  await db.application.update({
    where: { id: applicationId },
    data: {
      ...(shouldUpdateStatus && { latestStatus: newStatus }),
      ...(result.extracted.jobTitle && !application.jobTitle && {
        jobTitle: result.extracted.jobTitle,
      }),
      ...(result.extracted.roleId && !application.roleId && {
        roleId: result.extracted.roleId,
      }),
      ...(result.extracted.nextStep && { nextStep: result.extracted.nextStep }),
      ...(result.extracted.deadline && {
        deadline: new Date(result.extracted.deadline),
      }),
      aiSummary: result.summary,
      confidenceScore: result.confidenceScore,
      appliedDate: application.appliedDate ?? receivedAt,
    },
  });
}

export async function getDashboardStats(
  userId: string
): Promise<DashboardStats> {
  const applications = await db.application.findMany({
    where: { userId },
    select: { latestStatus: true },
  });

  const stats: DashboardStats = {
    totalApplications: applications.length,
    rejections: 0,
    assessments: 0,
    interviews: 0,
    positiveResponses: 0,
    noResponse: 0,
    offers: 0,
  };

  for (const app of applications) {
    switch (app.latestStatus) {
      case "REJECTED":
        stats.rejections++;
        break;
      case "ASSESSMENT":
        stats.assessments++;
        break;
      case "INTERVIEW":
        stats.interviews++;
        break;
      case "FOLLOW_UP":
        stats.positiveResponses++;
        break;
      case "NO_RESPONSE":
        stats.noResponse++;
        break;
      case "OFFER":
        stats.offers++;
        break;
    }
  }

  return stats;
}

export async function markStaleApplications(userId: string) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  await db.application.updateMany({
    where: {
      userId,
      latestStatus: "APPLIED",
      updatedAt: { lt: thirtyDaysAgo },
    },
    data: { latestStatus: "NO_RESPONSE" },
  });
}
