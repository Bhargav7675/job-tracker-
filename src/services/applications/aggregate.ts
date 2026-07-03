import { db } from "@/lib/db";
import type { ApplicationStatus, EmailStatus } from "@prisma/client";
import type { ClassificationResult, DashboardStats, ParsedEmail } from "@/types";
import {
  extractCompanyFromSender,
  extractCompanyFromSubject,
  extractJobTitleFromText,
  extractRoleIdFromText,
} from "@/services/ai/classify";
import { getDefaultResumeId } from "@/lib/resumes";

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

const INVALID_ROLE_IDS = new Set([
  "relative",
  "absolute",
  "important",
  "search",
  "opportunities",
  "confirmation",
  "application",
  "ffffff",
]);

function isValidRoleId(roleId: string | null | undefined): roleId is string {
  if (!roleId) return false;
  return roleId.length >= 4 && !INVALID_ROLE_IDS.has(roleId.toLowerCase());
}

function isValidJobTitle(title: string | null | undefined): title is string {
  if (!title) return false;
  const lower = title.toLowerCase();
  if (title.length < 4 || title.length > 70) return false;
  const garbage = [
    "has been received",
    "you applied to",
    "joining our team",
    "in the meantime",
    "working with",
    "to the role of",
    "to jobs",
  ];
  return !garbage.some((g) => lower.includes(g));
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

  const jobTitle =
    result.extracted.jobTitle ??
    extractJobTitleFromText(email.subject, email.body) ??
    extractJobTitleFromText(email.snippet);

  const roleId =
    result.extracted.roleId ??
    extractRoleIdFromText(email.subject, email.body) ??
    extractRoleIdFromText(email.snippet);

  result.extracted.jobTitle = jobTitle;
  result.extracted.roleId = roleId;
  result.extracted.companyName = companyName;

  const isConfirmation =
    result.classification === "APPLICATION_CONFIRMATION";

  if (isConfirmation) {
    if (isValidRoleId(roleId)) {
      const byRole = await db.application.findFirst({
        where: {
          userId,
          companyName: { equals: companyName, mode: "insensitive" },
          roleId: { equals: roleId, mode: "insensitive" },
        },
        orderBy: { createdAt: "desc" },
      });
      if (byRole) return byRole;
    }

    if (isValidJobTitle(jobTitle)) {
      const byTitle = await db.application.findFirst({
        where: {
          userId,
          companyName: { equals: companyName, mode: "insensitive" },
          jobTitle: { equals: jobTitle, mode: "insensitive" },
        },
        orderBy: { createdAt: "desc" },
      });
      if (byTitle) return byTitle;
    }
  } else {
    if (isValidRoleId(roleId)) {
      const byRole = await db.application.findFirst({
        where: {
          userId,
          companyName: { equals: companyName, mode: "insensitive" },
          roleId: { equals: roleId, mode: "insensitive" },
        },
        orderBy: { updatedAt: "desc" },
      });
      if (byRole) return byRole;
    }

    if (isValidJobTitle(jobTitle)) {
      const byTitle = await db.application.findFirst({
        where: {
          userId,
          companyName: { equals: companyName, mode: "insensitive" },
          jobTitle: { equals: jobTitle, mode: "insensitive" },
        },
        orderBy: { updatedAt: "desc" },
      });
      if (byTitle) return byTitle;
    }

    const threadLink = await db.applicationEmail.findFirst({
      where: {
        userId,
        gmailThreadId: email.gmailThreadId,
        applicationId: { not: null },
      },
      select: { applicationId: true },
      orderBy: { receivedAt: "desc" },
    });
    if (threadLink?.applicationId) {
      const linked = await db.application.findUnique({
        where: { id: threadLink.applicationId },
      });
      if (linked) return linked;
    }
  }

  const defaultResumeId = await getDefaultResumeId(userId);

  return db.application.create({
    data: {
      userId,
      companyName,
      jobTitle,
      roleId,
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
      resumeId: defaultResumeId,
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

export async function backfillApplicationMetadata(userId: string) {
  const defaultResumeId = await getDefaultResumeId(userId);

  if (defaultResumeId) {
    await db.application.updateMany({
      where: { userId, resumeId: null },
      data: { resumeId: defaultResumeId },
    });
  }

  const appsMissingTitle = await db.application.findMany({
    where: {
      userId,
      OR: [{ jobTitle: null }, { jobTitle: "" }],
    },
    include: {
      emails: {
        orderBy: { receivedAt: "desc" },
        take: 5,
        select: { subject: true, snippet: true, body: true },
      },
    },
  });

  for (const app of appsMissingTitle) {
    let jobTitle: string | null = null;
    let roleId: string | null = app.roleId;
    for (const email of app.emails) {
      jobTitle =
        extractJobTitleFromText(email.subject, email.body ?? "") ??
        extractJobTitleFromText(email.snippet);
      roleId =
        roleId ??
        extractRoleIdFromText(email.subject, email.body ?? "") ??
        extractRoleIdFromText(email.snippet);
      if (jobTitle && roleId) break;
    }
    if (jobTitle || roleId) {
      await db.application.update({
        where: { id: app.id },
        data: {
          ...(jobTitle && { jobTitle }),
          ...(roleId && !app.roleId && { roleId }),
        },
      });
    }
  }
}

export async function rebuildApplicationsPerConfirmation(userId: string) {
  const confirmations = await db.applicationEmail.findMany({
    where: {
      userId,
      classification: "APPLICATION_CONFIRMATION",
    },
    orderBy: { receivedAt: "asc" },
  });

  const otherEmails = await db.applicationEmail.findMany({
    where: {
      userId,
      classification: { not: "APPLICATION_CONFIRMATION" },
    },
    orderBy: { receivedAt: "asc" },
  });

  await db.applicationEmail.updateMany({
    where: { userId },
    data: { applicationId: null },
  });
  await db.application.deleteMany({ where: { userId } });

  let created = 0;

  for (const row of confirmations) {
    const message: ParsedEmail = {
      gmailMessageId: row.gmailMessageId,
      gmailThreadId: row.gmailThreadId,
      subject: row.subject,
      sender: row.sender,
      snippet: row.snippet,
      body: row.body ?? "",
      receivedAt: row.receivedAt,
    };

    const extracted = row.extractedData as ClassificationResult["extracted"] | null;
    const result: ClassificationResult = {
      classification: row.classification,
      confidenceScore: row.confidenceScore ?? 0.5,
      summary: row.snippet,
      extracted: {
        companyName:
          extracted?.companyName ??
          extractCompanyFromSubject(row.subject) ??
          extractCompanyFromSender(row.sender),
        jobTitle:
          extracted?.jobTitle ??
          extractJobTitleFromText(row.subject, row.body ?? "") ??
          extractJobTitleFromText(row.snippet),
        roleId:
          extracted?.roleId ??
          extractRoleIdFromText(row.subject, row.body ?? "") ??
          extractRoleIdFromText(row.snippet),
        appliedDate: row.receivedAt.toISOString(),
        latestStatus: row.classification,
        nextStep: null,
        deadline: null,
        confidenceScore: row.confidenceScore ?? 0.5,
      },
    };

    const application = await findOrCreateApplication(userId, result, message);
    const isNew =
      (await db.applicationEmail.count({
        where: { applicationId: application.id },
      })) === 0;
    if (isNew) created++;

    await db.applicationEmail.update({
      where: { id: row.id },
      data: { applicationId: application.id },
    });
    await updateApplicationFromEmail(application.id, result, row.receivedAt);
  }

  for (const row of otherEmails) {
    const message: ParsedEmail = {
      gmailMessageId: row.gmailMessageId,
      gmailThreadId: row.gmailThreadId,
      subject: row.subject,
      sender: row.sender,
      snippet: row.snippet,
      body: row.body ?? "",
      receivedAt: row.receivedAt,
    };

    const extracted = row.extractedData as ClassificationResult["extracted"] | null;
    const result: ClassificationResult = {
      classification: row.classification,
      confidenceScore: row.confidenceScore ?? 0.5,
      summary: row.snippet,
      extracted: {
        companyName:
          extracted?.companyName ??
          extractCompanyFromSubject(row.subject) ??
          extractCompanyFromSender(row.sender),
        jobTitle:
          extracted?.jobTitle ??
          extractJobTitleFromText(row.subject, row.body ?? "") ??
          extractJobTitleFromText(row.snippet),
        roleId:
          extracted?.roleId ??
          extractRoleIdFromText(row.subject, row.body ?? "") ??
          extractRoleIdFromText(row.snippet),
        appliedDate: row.receivedAt.toISOString(),
        latestStatus: row.classification,
        nextStep: null,
        deadline: null,
        confidenceScore: row.confidenceScore ?? 0.5,
      },
    };

    const application = await findOrCreateApplication(userId, result, message);
    await db.applicationEmail.update({
      where: { id: row.id },
      data: { applicationId: application.id },
    });
    await updateApplicationFromEmail(application.id, result, row.receivedAt);
  }

  const totalApplications = await db.application.count({ where: { userId } });

  return {
    confirmationsProcessed: confirmations.length,
    applicationsCreated: created,
    totalApplications,
  };
}

export async function linkOrphanJobEmails(userId: string) {
  const orphans = await db.applicationEmail.findMany({
    where: {
      userId,
      applicationId: null,
      classification: { not: "NOT_RELEVANT" },
    },
    orderBy: { receivedAt: "asc" },
  });

  let linked = 0;

  for (const row of orphans) {
    const message: ParsedEmail = {
      gmailMessageId: row.gmailMessageId,
      gmailThreadId: row.gmailThreadId,
      subject: row.subject,
      sender: row.sender,
      snippet: row.snippet,
      body: row.body ?? "",
      receivedAt: row.receivedAt,
    };

    const extracted = row.extractedData as ClassificationResult["extracted"] | null;
    const result: ClassificationResult = {
      classification: row.classification,
      confidenceScore: row.confidenceScore ?? 0.5,
      summary: row.snippet,
      extracted: extracted ?? {
        companyName: null,
        jobTitle: null,
        roleId: null,
        appliedDate: row.receivedAt.toISOString(),
        latestStatus: row.classification,
        nextStep: null,
        deadline: null,
        confidenceScore: row.confidenceScore ?? 0.5,
      },
    };

    const application = await findOrCreateApplication(userId, result, message);
    await db.applicationEmail.update({
      where: { id: row.id },
      data: { applicationId: application.id },
    });
    await updateApplicationFromEmail(application.id, result, row.receivedAt);
    linked++;
  }

  return { linked };
}
