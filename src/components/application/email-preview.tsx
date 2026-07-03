import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { EmailEvent } from "@/lib/types";

interface EmailPreviewProps {
  email: EmailEvent;
  showCta?: boolean;
}

export function EmailPreview({ email, showCta }: EmailPreviewProps) {
  return (
    <Card>
      <CardHeader className="border-b border-white/[0.06] pb-4">
        <CardTitle className="text-base font-semibold text-zinc-100">
          Email Preview
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="space-y-4 p-6">
          <div className="space-y-1">
            <p className="text-lg font-semibold text-zinc-100">{email.subject}</p>
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <span className="font-medium text-zinc-300">{email.sender}</span>
              <span>·</span>
              <span>{formatDate(email.date)}</span>
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-4">
            <p className="text-sm leading-relaxed text-zinc-400">
              {email.snippet}
            </p>
            {email.snippet.length < 200 && (
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Please complete the assessment at your earliest convenience. The
                assessment consists of coding questions and should take approximately
                90 minutes. You will have 5 days to complete it from the date of
                this email.
              </p>
            )}
          </div>
          {showCta && (
            <Button className="w-full glow-purple-sm sm:w-auto">
              Start Assessment
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
