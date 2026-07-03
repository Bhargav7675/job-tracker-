import type {
  ApplicationStatus,
  EmailStatus,
  SyncJobStatus,
  SyncJobType,
} from "@prisma/client";

export type {
  ApplicationStatus,
  EmailStatus,
  SyncJobStatus,
  SyncJobType,
};

export const EMAIL_STATUS_LABELS: Record<EmailStatus, string> = {
  APPLICATION_CONFIRMATION: "Application Confirmation",
  REJECTION: "Rejection",
  ASSESSMENT: "Assessment",
  INTERVIEW: "Interview",
  RECRUITER_POSITIVE_REPLY: "Recruiter Positive Reply",
  OFFER: "Offer",
  FOLLOW_UP_REQUIRED: "Follow-up Required",
  NOT_RELEVANT: "Not Relevant",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: "Applied",
  ASSESSMENT: "Assessment",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
  NO_RESPONSE: "No Response",
  FOLLOW_UP: "Follow-up",
};

export interface ExtractedJobData {
  companyName: string | null;
  jobTitle: string | null;
  roleId: string | null;
  appliedDate: string | null;
  latestStatus: string | null;
  nextStep: string | null;
  deadline: string | null;
  confidenceScore: number;
}

export interface ClassificationResult {
  classification: EmailStatus;
  confidenceScore: number;
  extracted: ExtractedJobData;
  summary: string;
}

export interface DashboardStats {
  totalApplications: number;
  rejections: number;
  assessments: number;
  interviews: number;
  positiveResponses: number;
  noResponse: number;
  offers: number;
}

export interface ParsedEmail {
  gmailMessageId: string;
  gmailThreadId: string;
  subject: string;
  sender: string;
  snippet: string;
  body: string;
  receivedAt: Date;
}

export const GMAIL_JOB_SEARCH_QUERY =
  "subject:(application OR interview OR assessment OR rejection OR recruiter) OR from:(workday OR greenhouse OR lever OR icims OR successfactors) newer_than:12m";

/** Job application emails — optimized for discovery (last 120 days). */
export const GMAIL_APPLICATIONS_QUERY =
  '-in:spam -in:trash newer_than:120d (apply OR applying OR application OR "thank you for applying" OR "thanks for applying" OR "application received" OR "keep track of your application" OR "received your application" OR interview OR assessment OR rejection OR offer OR position OR hiring OR greenhouse OR workday OR lever OR icims OR successfactors OR ashby OR smartrecruiters OR amazon.jobs OR careers OR talent OR recruiting OR submitted OR confirmation)';

/** Full inbox sync: all received mail except spam/trash/drafts, no date limit. */
export const GMAIL_FULL_INBOX_QUERY = "-in:spam -in:trash -in:drafts";

/** Job-focused sync across all history — faster and catches application emails. */
export const GMAIL_JOB_FULL_HISTORY_QUERY =
  '-in:spam -in:trash (apply OR applying OR application OR interview OR assessment OR rejection OR recruiter OR offer OR position OR hiring OR greenhouse OR workday OR lever OR icims OR successfactors OR ashby OR smartrecruiters OR "thank you for applying" OR "application received" OR "keep track of your application")';

/** Recent mail sync — job emails from last 30 days. */
export const GMAIL_RECENT_QUERY =
  '-in:spam -in:trash newer_than:30d (apply OR applying OR application OR "thank you for applying" OR "thanks for applying" OR "application received" OR interview OR assessment OR rejection OR offer OR position OR hiring OR greenhouse OR workday OR lever OR ashby OR amazon.jobs OR careers OR talent)';

export function getGmailSyncQuery(): string {
  return process.env.GMAIL_SYNC_QUERY ?? GMAIL_APPLICATIONS_QUERY;
}

export function getGmailSyncQueryForType(
  type: "FULL" | "INCREMENTAL" = "FULL"
): string {
  if (type === "INCREMENTAL") {
    return process.env.GMAIL_SYNC_RECENT_QUERY ?? GMAIL_RECENT_QUERY;
  }
  return getGmailSyncQuery();
}

export function getGmailSyncBatchSize(): number {
  const size = Number(process.env.GMAIL_SYNC_BATCH_SIZE ?? "100");
  return Number.isFinite(size) && size > 0 ? Math.min(size, 100) : 50;
}
