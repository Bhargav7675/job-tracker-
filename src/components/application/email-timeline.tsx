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

export function EmailTimeline({ emails }: EmailTimelineProps) {
  const sorted = [...emails].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Email Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-0">
          {sorted.map((email, index) => {
            const config = getStatusConfig(email.status);
            const isLast = index === sorted.length - 1;
            return (
              <div key={email.id} className="relative flex gap-4 pb-6">
                {!isLast && (
                  <div className="absolute left-[11px] top-6 bottom-0 w-px bg-border" />
                )}
                <div className="relative z-10 shrink-0">
                  {isLast ? (
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                  ) : (
                    <Circle className="h-6 w-6 text-muted-foreground fill-background" />
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium leading-tight">
                        {email.subject}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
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
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatDate(email.date)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
