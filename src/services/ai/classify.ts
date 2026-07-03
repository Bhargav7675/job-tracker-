import type { EmailStatus } from "@prisma/client";
import type { ClassificationResult, ParsedEmail } from "@/types";
import { chatCompletion } from "@/lib/ai-provider";

const CLASSIFICATION_PROMPT = `You are an expert job application email classifier. Analyze the email and return a JSON object with:

{
  "classification": one of: APPLICATION_CONFIRMATION, REJECTION, ASSESSMENT, INTERVIEW, RECRUITER_POSITIVE_REPLY, OFFER, FOLLOW_UP_REQUIRED, NOT_RELEVANT,
  "confidenceScore": number between 0 and 1,
  "summary": brief 1-2 sentence summary of the email,
  "extracted": {
    "companyName": string or null,
    "jobTitle": string or null,
    "roleId": string or null (job requisition ID, req ID, job ID if mentioned),
    "appliedDate": ISO date string or null,
    "latestStatus": string or null,
    "nextStep": string or null (what the candidate should do next),
    "deadline": ISO date string or null (any mentioned deadline)
  }
}

Classification guidelines:
- APPLICATION_CONFIRMATION: automated confirmation after applying, "thank you for applying", application received
- REJECTION: rejection or "not moving forward" emails
- ASSESSMENT: coding tests, take-home assignments, HackerRank, etc.
- INTERVIEW: interview invitations or scheduling
- RECRUITER_POSITIVE_REPLY: positive human responses from recruiters
- OFFER: job offers or offer letters
- FOLLOW_UP_REQUIRED: emails requiring candidate action
- NOT_RELEVANT: unrelated to job applications (newsletters, marketing, unrelated receipts)

Return ONLY valid JSON, no markdown.`;

const JOB_SIGNAL_PATTERN =
  /apply|applying|application|interview|assessment|rejection|recruiter|offer|position|role|hiring|careers|talent|workday|greenhouse|lever|icims|successfactors|hackerrank|codility|job\s?id|req\s?id|requisition|candidate|onboarding|moved forward|not selected|unfortunately|thank you for|received your|interest in|submitted your|confirmation/i;

const JOB_SENDER_PATTERN =
  /(workday|greenhouse|lever|icims|successfactors|smartrecruiters|ashby|bamboohr|taleo|careers|\.jobs|talent|recruit|amazon\.jobs|myworkdayjobs|jobvite|breezy|rippling)/i;

export function isLikelyJobEmail(email: ParsedEmail): boolean {
  const haystack =
    `${email.subject} ${email.sender} ${email.snippet} ${email.body.slice(0, 500)}`.toLowerCase();
  return JOB_SIGNAL_PATTERN.test(haystack) || JOB_SENDER_PATTERN.test(email.sender);
}

export function extractRoleIdFromText(
  subject: string,
  body = ""
): string | null {
  const text = `${subject} ${body.slice(0, 3000)}`;
  const blocklist = new Set([
    "relative",
    "absolute",
    "important",
    "ffffff",
    "000000",
    "confirmation",
    "application",
  ]);

  const patterns = [
    /\((?:ID|Id|id|Job ID|Req(?:uisition)?(?: ID)?)\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{3,})\)/,
    /\b(?:job|req(?:uisition)?|requisition|position|role)\s*(?:id|#|number|no\.?)?\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{4,})\b/i,
    /\b(JR\d{4,})\b/i,
    /\b(REQ-?\d{4,})\b/i,
    /\b(R\d{6,})\b/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const id = match[1].trim();
      if (id.length <= 20 && !blocklist.has(id.toLowerCase())) {
        return id;
      }
    }
  }

  return null;
}

export function extractJobTitleFromText(
  subject: string,
  body = ""
): string | null {
  const text = `${subject} ${body.slice(0, 500)}`;
  const patterns = [
    /interest in (?:the\s+)?(.+?)(?:\s*\(|\s+at\s+|\s+-\s+|,\s*ID\b|$)/i,
    /(?:for|to)\s+the\s+(.+?)\s+(?:role|position|job)\b/i,
    /(?:application|applied|applying)(?:\s+for)?[:\s]+(.+?)(?:\s+at\s+|\s+-\s+|\s+\||$)/i,
    /(?:position|role|job)[:\s]+(.+?)(?:\s+at\s+|\s+-\s+|\s+\||$)/i,
    /(?:for the|for)\s+(.+?)\s+(?:position|role|opening)/i,
    /\b((?:senior|staff|principal|lead|junior)?\s*(?:software|data|machine learning|product|marketing|business|financial|research)\s+(?:engineer|scientist|manager|analyst|intern)(?:\s+[IVX]+)?)\b/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const title = match[1].trim().replace(/\s+/g, " ");
      if (title.length >= 3 && title.length <= 80 && !title.toLowerCase().includes("has been received")) {
        return title;
      }
    }
  }

  return null;
}

export function extractCompanyFromSubject(subject: string): string | null {
  const amazonJobs = subject.match(/amazon\.jobs/i);
  if (amazonJobs) return "Amazon";

  const patterns = [
    /thank you for applying(?:\s+to)?\s+(.+?)(?:\s*[-–—|!]|$)/i,
    /application (?:received|submitted|confirmed)(?:\s+(?:for|to|at|with))?\s+(.+?)(?:\s*[-–—|!]|$)/i,
    /your application (?:to|at|with)\s+(.+?)(?:\s*[-–—|!]|$)/i,
    /keep track of your application(?:\s+at)?\s+(.+?)(?:\s*[-–—|!]|$)/i,
    /(?:update on|status of) your application (?:to|at|with)\s+(.+?)(?:\s*[-–—|!]|$)/i,
  ];

  for (const pattern of patterns) {
    const match = subject.match(pattern);
    if (match?.[1]) {
      return match[1].trim().replace(/\s+/g, " ");
    }
  }

  return null;
}

export function extractCompanyFromSender(sender: string): string | null {
  const domain = sender.split("@")[1]?.toLowerCase();
  if (!domain) return null;

  const known: Record<string, string> = {
    "amazon.jobs": "Amazon",
    "mail.amazon.jobs": "Amazon",
    "google.com": "Google",
    "meta.com": "Meta",
    "facebook.com": "Meta",
    "facebookmail.com": "Meta",
    "ashbyhq.com": "Ashby",
    "myworkday.com": "Workday",
    "greenhouse-mail.io": "Greenhouse",
  };

  for (const [key, name] of Object.entries(known)) {
    if (domain.includes(key.split(".")[0]!)) {
      if (key.startsWith("greenhouse")) return null;
      return name;
    }
  }

  if (domain.includes("nvidia")) return "NVIDIA";
  if (domain.includes("amazon")) return "Amazon";
  if (domain.includes("facebook") || domain.includes("meta")) return "Meta";
  if (domain.includes("google")) return "Google";
  if (domain.includes("greenhouse")) return null;
  if (domain.includes("workday")) return null;
  if (domain.includes("ashby")) return "Ashby";

  const skip = new Set([
    "mail",
    "jobs",
    "careers",
    "noreply",
    "no-reply",
    "us",
    "em",
    "io",
    "com",
    "net",
    "org",
    "co",
    "my",
  ]);
  const parts = domain.split(".").filter((part) => !skip.has(part));
  const name = parts[parts.length - 1] ?? parts[0];
  if (!name) return null;

  return name.charAt(0).toUpperCase() + name.slice(1);
}

function getFallbackResult(email: ParsedEmail): ClassificationResult {
  const subject = email.subject.toLowerCase();
  let classification: EmailStatus = "NOT_RELEVANT";

  if (
    subject.includes("reject") ||
    subject.includes("not moving forward") ||
    subject.includes("not selected") ||
    subject.includes("unfortunately")
  ) {
    classification = "REJECTION";
  } else if (subject.includes("interview")) {
    classification = "INTERVIEW";
  } else if (subject.includes("assessment") || subject.includes("hackerrank")) {
    classification = "ASSESSMENT";
  } else if (subject.includes("offer")) {
    classification = "OFFER";
  } else if (
    subject.includes("application") ||
    subject.includes("applying") ||
    subject.includes("applied") ||
    subject.includes("received") ||
    subject.includes("submitted")
  ) {
    classification = "APPLICATION_CONFIRMATION";
  } else if (isLikelyJobEmail(email)) {
    classification = "APPLICATION_CONFIRMATION";
  }

  const companyName =
    extractCompanyFromSubject(email.subject) ??
    extractCompanyFromSender(email.sender);

  const jobTitle =
    extractJobTitleFromText(email.subject, email.body) ??
    extractJobTitleFromText(email.snippet);

  const roleId =
    extractRoleIdFromText(email.subject, email.body) ??
    extractRoleIdFromText(email.snippet);

  return {
    classification,
    confidenceScore: classification === "NOT_RELEVANT" ? 0.2 : 0.45,
    summary: email.snippet,
    extracted: {
      companyName,
      jobTitle,
      roleId,
      appliedDate: email.receivedAt.toISOString(),
      latestStatus: classification,
      nextStep: null,
      deadline: null,
      confidenceScore: classification === "NOT_RELEVANT" ? 0.2 : 0.45,
    },
  };
}

export async function classifyAndExtractEmail(
  email: ParsedEmail,
  options: { forceAi?: boolean } = {}
): Promise<ClassificationResult> {
  if (!options.forceAi && !isLikelyJobEmail(email)) {
    return getFallbackResult(email);
  }

  const emailContent = `
Subject: ${email.subject}
From: ${email.sender}
Date: ${email.receivedAt.toISOString()}
Snippet: ${email.snippet}
Body: ${email.body.slice(0, 4000)}
`.trim();

  try {
    const content = await chatCompletion({
      messages: [
        { role: "system", content: CLASSIFICATION_PROMPT },
        { role: "user", content: emailContent },
      ],
      jsonMode: true,
      temperature: 0.1,
      model:
        process.env.GROQ_MODEL ?? "llama-3.1-8b-instant",
    });

    const parsed = JSON.parse(content) as {
      classification: string;
      confidenceScore: number;
      summary: string;
      extracted: ClassificationResult["extracted"];
    };

    const companyName =
      parsed.extracted?.companyName ??
      extractCompanyFromSubject(email.subject) ??
      extractCompanyFromSender(email.sender);

    const jobTitle =
      parsed.extracted?.jobTitle ??
      extractJobTitleFromText(email.subject, email.body) ??
      extractJobTitleFromText(email.snippet);

    const roleId =
      parsed.extracted?.roleId ??
      extractRoleIdFromText(email.subject, email.body) ??
      extractRoleIdFromText(email.snippet);

    return {
      classification: parsed.classification as EmailStatus,
      confidenceScore: parsed.confidenceScore ?? 0.5,
      summary: parsed.summary ?? "",
      extracted: {
        companyName,
        jobTitle,
        roleId,
        appliedDate: parsed.extracted?.appliedDate ?? null,
        latestStatus: parsed.extracted?.latestStatus ?? null,
        nextStep: parsed.extracted?.nextStep ?? null,
        deadline: parsed.extracted?.deadline ?? null,
        confidenceScore: parsed.confidenceScore ?? 0.5,
      },
    };
  } catch {
    return getFallbackResult(email);
  }
}
