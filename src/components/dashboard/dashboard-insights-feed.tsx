import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils";
import type { EmailStatus } from "@prisma/client";

interface ActivityItem {
  id: string;
  companyName: string;
  subject: string;
  classification: EmailStatus;
  receivedAt: Date;
}

const ACTIVITY_LABELS: Record<EmailStatus, string> = {
  APPLICATION_CONFIRMATION: "Application confirmed",
  REJECTION: "Rejection identified",
  ASSESSMENT: "Assessment received",
  INTERVIEW: "Interview detected",
  RECRUITER_POSITIVE_REPLY: "Recruiter replied",
  OFFER: "Offer received",
  FOLLOW_UP_REQUIRED: "Follow-up needed",
  NOT_RELEVANT: "Email update",
};

const ACTIVITY_COLORS: Record<EmailStatus, string> = {
  APPLICATION_CONFIRMATION: "bg-violet-500",
  REJECTION: "bg-red-500",
  ASSESSMENT: "bg-blue-500",
  INTERVIEW: "bg-emerald-500",
  RECRUITER_POSITIVE_REPLY: "bg-green-500",
  OFFER: "bg-amber-500",
  FOLLOW_UP_REQUIRED: "bg-orange-500",
  NOT_RELEVANT: "bg-zinc-500",
};

export function DashboardInsightsFeed({
  activities,
}: {
  activities: ActivityItem[];
}) {
  return (
    <Card className="glass-card h-full flex-1">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-400" />
          <CardTitle className="text-base">AI Insights</CardTitle>
        </div>
        <p className="text-sm text-zinc-500">Latest updates from your inbox</p>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">
            Sync Gmail to see live application updates here.
          </p>
        ) : (
          <ul className="space-y-3">
            {activities.map((item) => (
              <li
                key={item.id}
                className="flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-violet-500/15"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${ACTIVITY_COLORS[item.classification]}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-zinc-300">
                    <span className="font-medium text-zinc-100">
                      {ACTIVITY_LABELS[item.classification]}:
                    </span>{" "}
                    {item.companyName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-600">
                    {item.subject}
                  </p>
                  <p className="mt-1 text-[10px] text-zinc-600">
                    {formatRelativeTime(item.receivedAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
