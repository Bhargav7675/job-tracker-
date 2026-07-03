import type { ApplicationStatus } from "./types";

export const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; className: string; dotColor: string; chartColor: string }
> = {
  "Application Confirmation": {
    label: "Applied",
    className:
      "bg-blue-500/15 text-blue-300 border-blue-500/30 hover:bg-blue-500/20",
    dotColor: "bg-blue-400",
    chartColor: "#60A5FA",
  },
  Rejection: {
    label: "Rejected",
    className:
      "bg-red-500/15 text-red-300 border-red-500/30 hover:bg-red-500/20",
    dotColor: "bg-red-400",
    chartColor: "#F87171",
  },
  Assessment: {
    label: "Assessment",
    className:
      "bg-amber-500/15 text-amber-300 border-amber-500/30 hover:bg-amber-500/20",
    dotColor: "bg-amber-400",
    chartColor: "#FBBF24",
  },
  Interview: {
    label: "Interview",
    className:
      "bg-violet-500/15 text-violet-300 border-violet-500/30 hover:bg-violet-500/20",
    dotColor: "bg-violet-400",
    chartColor: "#A78BFA",
  },
  "Recruiter Positive Reply": {
    label: "Positive",
    className:
      "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20",
    dotColor: "bg-emerald-400",
    chartColor: "#34D399",
  },
  Offer: {
    label: "Offer",
    className:
      "bg-teal-500/15 text-teal-300 border-teal-500/30 hover:bg-teal-500/20",
    dotColor: "bg-teal-400",
    chartColor: "#2DD4BF",
  },
  "Follow-up Required": {
    label: "Follow-up",
    className:
      "bg-yellow-500/15 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/20",
    dotColor: "bg-yellow-400",
    chartColor: "#FACC15",
  },
  "Not Relevant": {
    label: "Not Relevant",
    className:
      "bg-slate-500/15 text-slate-400 border-slate-500/30 hover:bg-slate-500/20",
    dotColor: "bg-slate-400",
    chartColor: "#94A3B8",
  },
  "No Response": {
    label: "No Response",
    className:
      "bg-zinc-500/15 text-zinc-400 border-zinc-500/30 hover:bg-zinc-500/20",
    dotColor: "bg-zinc-400",
    chartColor: "#71717A",
  },
};

export function getStatusConfig(status: ApplicationStatus) {
  return STATUS_CONFIG[status];
}
