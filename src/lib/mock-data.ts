import type {
  Application,
  ApplicationStatus,
  ChartDataPoint,
  DashboardStats,
  StatusDistribution,
} from "./types";
import { STATUS_CONFIG } from "./status";

export const DEMO_USER = {
  name: "Arjun",
  email: "arjun@example.com",
  image: null,
};

export const MOCK_APPLICATIONS: Application[] = [
  {
    id: "1",
    company: "Amazon",
    jobTitle: "Software Development Engineer II",
    roleId: "AMZ-48291",
    status: "Assessment",
    appliedDate: "2026-06-15",
    latestUpdate: "Online assessment link received",
    nextStep: "Complete online assessment by Jul 10",
    deadline: "2026-07-10",
    confidenceScore: 0.94,
    resumeUsed: "Arjun_SDE_Resume.pdf",
    aiSummary:
      "Amazon has sent you an online assessment for the SDE II role. Your application was received and reviewed. The next step is to complete the coding assessment within 5 days.",
    emails: [
      {
        id: "e1",
        subject: "Thank you for applying to Amazon",
        sender: "Amazon Recruiting <no-reply@amazon.jobs>",
        snippet: "We have received your application for Software Development Engineer II...",
        date: "2026-06-15T10:30:00Z",
        status: "Application Confirmation",
      },
      {
        id: "e2",
        subject: "Your Amazon application has been received",
        sender: "Amazon Recruiting <no-reply@amazon.jobs>",
        snippet: "Your application is now under review by our hiring team...",
        date: "2026-06-16T14:22:00Z",
        status: "Application Confirmation",
      },
      {
        id: "e3",
        subject: "Complete your Amazon Online Assessment",
        sender: "Amazon Recruiting <no-reply@amazon.jobs>",
        snippet: "Congratulations! You have been selected to proceed to the next stage...",
        date: "2026-06-28T09:15:00Z",
        status: "Assessment",
      },
    ],
  },
  {
    id: "2",
    company: "Microsoft",
    jobTitle: "Senior Software Engineer",
    roleId: "MS-72941",
    status: "Interview",
    appliedDate: "2026-05-20",
    latestUpdate: "Phone screen scheduled for Jul 5",
    nextStep: "Prepare for technical phone screen",
    confidenceScore: 0.91,
    resumeUsed: "Arjun_SDE_Resume.pdf",
    aiSummary:
      "Microsoft has scheduled a phone screen for the Senior Software Engineer position. Your application progressed through initial review successfully.",
    emails: [
      {
        id: "e4",
        subject: "Application received - Microsoft",
        sender: "Microsoft Careers <careers@microsoft.com>",
        snippet: "Thank you for your interest in Microsoft...",
        date: "2026-05-20T11:00:00Z",
        status: "Application Confirmation",
      },
      {
        id: "e5",
        subject: "Interview Invitation - Microsoft",
        sender: "Microsoft Recruiting <recruiting@microsoft.com>",
        snippet: "We would like to schedule a phone screen with you...",
        date: "2026-06-25T16:45:00Z",
        status: "Interview",
      },
    ],
  },
  {
    id: "3",
    company: "Google",
    jobTitle: "Software Engineer, L4",
    roleId: "GOOG-33102",
    status: "Recruiter Positive Reply",
    appliedDate: "2026-06-01",
    latestUpdate: "Recruiter reached out with next steps",
    nextStep: "Respond to recruiter email",
    confidenceScore: 0.88,
    resumeUsed: "Arjun_SWE_Google.pdf",
    aiSummary:
      "A Google recruiter has reached out with positive feedback on your profile. They want to discuss the Software Engineer L4 role further.",
    emails: [
      {
        id: "e6",
        subject: "Your Google application",
        sender: "Google Careers <noreply@google.com>",
        snippet: "We received your application for Software Engineer, L4...",
        date: "2026-06-01T08:00:00Z",
        status: "Application Confirmation",
      },
      {
        id: "e7",
        subject: "Re: Software Engineer opportunity at Google",
        sender: "Sarah Chen <sarah.chen@google.com>",
        snippet: "Hi Arjun, I came across your profile and think you'd be a great fit...",
        date: "2026-06-22T13:30:00Z",
        status: "Recruiter Positive Reply",
      },
    ],
  },
  {
    id: "4",
    company: "Meta",
    jobTitle: "Software Engineer, Product",
    roleId: "META-88201",
    status: "Rejection",
    appliedDate: "2026-04-10",
    latestUpdate: "Application not selected to proceed",
    confidenceScore: 0.96,
    resumeUsed: "Arjun_SDE_Resume.pdf",
    aiSummary:
      "Meta has decided not to move forward with your application for Software Engineer, Product at this time.",
    emails: [
      {
        id: "e8",
        subject: "Update on your Meta application",
        sender: "Meta Recruiting <recruiting@meta.com>",
        snippet: "Thank you for your interest in Meta. After careful review...",
        date: "2026-05-15T10:00:00Z",
        status: "Rejection",
      },
    ],
  },
  {
    id: "5",
    company: "Stripe",
    jobTitle: "Backend Engineer",
    roleId: "STR-44102",
    status: "No Response",
    appliedDate: "2026-05-28",
    latestUpdate: "No response after 35 days",
    confidenceScore: 0.72,
    resumeUsed: "Arjun_Backend_Resume.pdf",
    aiSummary:
      "You applied to Stripe 35 days ago with no response yet. Consider following up with the recruiting team.",
    emails: [
      {
        id: "e9",
        subject: "Application received - Stripe",
        sender: "Stripe Careers <jobs@stripe.com>",
        snippet: "Thanks for applying to the Backend Engineer role...",
        date: "2026-05-28T15:00:00Z",
        status: "Application Confirmation",
      },
    ],
  },
  {
    id: "6",
    company: "Netflix",
    jobTitle: "Senior Software Engineer",
    roleId: "NFLX-22901",
    status: "Offer",
    appliedDate: "2026-03-01",
    latestUpdate: "Offer letter received",
    nextStep: "Review and respond to offer by Jul 8",
    deadline: "2026-07-08",
    confidenceScore: 0.98,
    resumeUsed: "Arjun_Senior_Resume.pdf",
    aiSummary:
      "Congratulations! Netflix has extended an offer for the Senior Software Engineer role. Review the compensation package and respond by the deadline.",
    emails: [
      {
        id: "e10",
        subject: "Offer Letter - Netflix",
        sender: "Netflix Talent <talent@netflix.com>",
        snippet: "We are pleased to extend an offer for the Senior Software Engineer position...",
        date: "2026-06-30T17:00:00Z",
        status: "Offer",
      },
    ],
  },
];

export function computeDashboardStats(
  applications: Application[]
): DashboardStats {
  return {
    totalApplications: applications.length,
    interviews: applications.filter((a) => a.status === "Interview").length,
    assessments: applications.filter((a) => a.status === "Assessment").length,
    offers: applications.filter((a) => a.status === "Offer").length,
    rejections: applications.filter((a) => a.status === "Rejection").length,
    noResponse: applications.filter((a) => a.status === "No Response").length,
    positiveResponses: applications.filter(
      (a) =>
        a.status === "Recruiter Positive Reply" ||
        a.status === "Interview" ||
        a.status === "Offer"
    ).length,
  };
}

export const MOCK_CHART_DATA: ChartDataPoint[] = [
  { month: "Jan", applications: 8 },
  { month: "Feb", applications: 12 },
  { month: "Mar", applications: 18 },
  { month: "Apr", applications: 15 },
  { month: "May", applications: 22 },
  { month: "Jun", applications: 28 },
  { month: "Jul", applications: 25 },
];

export function computeStatusDistribution(
  applications: Application[]
): StatusDistribution[] {
  const counts = new Map<ApplicationStatus, number>();
  for (const app of applications) {
    counts.set(app.status, (counts.get(app.status) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([status, count]) => ({
    status,
    count,
    fill: STATUS_CONFIG[status].chartColor,
  }));
}

export function getApplicationById(id: string): Application | undefined {
  return MOCK_APPLICATIONS.find((a) => a.id === id);
}
