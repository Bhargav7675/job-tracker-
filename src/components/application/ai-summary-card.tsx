import { Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Application } from "@/lib/types";

interface AiSummaryCardProps {
  application: Application;
}

export function AiSummaryCard({ application }: AiSummaryCardProps) {
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/10 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <CardTitle className="text-base font-semibold">AI Summary</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {application.aiSummary}
        </p>
        {application.nextStep && (
          <div className="rounded-lg border border-border bg-secondary/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <ArrowRight className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Next Step</span>
            </div>
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-border bg-background accent-primary"
              />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {application.nextStep}
              </span>
            </label>
            {application.deadline && (
              <p className="text-xs text-amber-400 mt-2 ml-7">
                Deadline: {new Date(application.deadline).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
