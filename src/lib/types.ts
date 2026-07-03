export type ApplicationStatus =
  | "Application Confirmation"
  | "Rejection"
  | "Assessment"
  | "Interview"
  | "Recruiter Positive Reply"
  | "Offer"
  | "Follow-up Required"
  | "Not Relevant"
  | "No Response";

export interface EmailEvent {
  id: string;
  subject: string;
  sender: string;
  snippet: string;
  date: string;
  status: ApplicationStatus;
}

export interface Application {
  id: string;
  company: string;
  jobTitle: string;
  roleId?: string;
  status: ApplicationStatus;
  appliedDate: string;
  latestUpdate: string;
  nextStep?: string;
  deadline?: string;
  confidenceScore: number;
  resumeUsed?: string;
  aiSummary: string;
  emails: EmailEvent[];
}

export interface DashboardStats {
  totalApplications: number;
  interviews: number;
  assessments: number;
  offers: number;
  rejections: number;
  noResponse: number;
  positiveResponses: number;
}

export interface ChartDataPoint {
  month: string;
  applications: number;
}

export interface StatusDistribution {
  status: ApplicationStatus;
  count: number;
  fill: string;
}
