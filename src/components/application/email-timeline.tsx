"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { getStatusConfig } from "@/lib/status";
import type { EmailEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EmailTimelineProps {
  emails: EmailEvent[];
}

function groupByDate(emails: EmailEvent[]) {
  const sorted = [...emails].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const groups = new Map<string, EmailEvent[]>();
  for (const email of sorted) {
    const key = formatDate(email.date);
    const list = groups.get(key) ?? [];
    list.push(email);
    groups.set(key, list);
  }

  return Array.from(groups.entries());
}

export function EmailTimeline({ emails }: EmailTimelineProps) {
  const groups = groupByDate(emails);

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Email Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {groups.map(([dateLabel, dayEmails]) => (
            <div key={dateLabel}>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                {dateLabel}
              </p>
              <div className="relative space-y-0">
                {dayEmails.map((email, index) => {
                  const config = getStatusConfig(email.status);
                  const isLast =
                    index === dayEmails.length - 1 &&
                    dateLabel === groups[groups.length - 1][0];

                  return (
                    <div
                      key={email.id}
                      className="relative flex gap-4 pb-5 animate-fade-in"
                    >
                      {!isLast && (
                        <div className="absolute left-[11px] top-6 bottom-0 w-px bg-gradient-to-b from-violet-500/30 to-transparent" />
                      )}
                      <div className="relative z-10 shrink-0">
                        {index === 0 ? (
                          <CheckCircle2 className="h-6 w-6 text-violet-400" />
                        ) : (
                          <Circle className="h-6 w-6 text-zinc-600 fill-[#0d1117]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 pt-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium leading-tight text-zinc-200">
                              {email.subject}
                            </p>
                            <p className="text-xs text-zinc-500 mt-1">
                              {email.sender}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium",
                              config.className
                            )}
                          >
                            {config.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
