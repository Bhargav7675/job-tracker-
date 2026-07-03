import type { ApplicationEmail } from "@prisma/client";
import { Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmailStatusBadge } from "@/components/dashboard/status-badge";
import { formatDateTime, decodeHtmlEntities } from "@/lib/utils";

export function ApplicationTimeline({
  emails,
}: {
  emails: ApplicationEmail[];
}) {
  if (emails.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
            <Mail className="h-6 w-6 text-zinc-600" />
          </div>
          <p className="text-sm font-medium text-zinc-400">
            No related emails found
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            Sync Gmail to populate the email timeline
          </p>
        </CardContent>
      </Card>
    );
  }

  const sorted = [...emails].sort(
    (a, b) => b.receivedAt.getTime() - a.receivedAt.getTime()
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
                <div className="absolute left-[17px] top-10 h-[calc(100%-24px)] w-px bg-gradient-to-b from-violet-500/50 via-violet-500/20 to-transparent" />
              )}

              <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-violet-500/40 bg-violet-600/20 shadow-sm shadow-violet-500/20">
                <Mail className="h-4 w-4 text-violet-400" />
              </div>

              <div className="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-all hover:border-violet-500/20 hover:bg-white/[0.04]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-zinc-200">{email.subject}</p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {email.sender}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <EmailStatusBadge status={email.classification} />
                    <span className="text-xs tabular-nums text-zinc-500">
                      {formatDateTime(email.receivedAt)}
                    </span>
                  </div>
                </div>
                {email.snippet && (
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400 line-clamp-3">
                    {decodeHtmlEntities(email.snippet)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
