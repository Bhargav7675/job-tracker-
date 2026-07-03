import { Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/applications/status-badge";
import type { EmailEvent } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface EmailTimelineProps {
  emails: EmailEvent[];
}

export function EmailTimeline({ emails }: EmailTimelineProps) {
  const sorted = [...emails].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email Timeline</CardTitle>
        <p className="text-sm text-zinc-500">
          {emails.length} related email{emails.length !== 1 ? "s" : ""}
        </p>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-0">
          {sorted.map((email, index) => (
            <div key={email.id} className="relative flex gap-4 pb-8 last:pb-0">
              {index < sorted.length - 1 && (
                <div className="absolute left-[17px] top-10 h-[calc(100%-24px)] w-px bg-gradient-to-b from-violet-500/40 to-white/5" />
              )}

              <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-600/15">
                <Mail className="h-4 w-4 text-violet-400" />
              </div>

              <div
                className={cn(
                  "flex-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-white/[0.1] hover:bg-white/[0.04]"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-zinc-200">{email.subject}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">{email.sender}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <StatusBadge status={email.status} />
                    <span className="text-xs text-zinc-500">
                      {formatDate(email.date)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {email.snippet}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
