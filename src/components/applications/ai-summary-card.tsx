import { Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

interface AiSummaryCardProps {
  summary: string;
  confidenceScore?: number | null;
  nextStep?: string | null;
  deadline?: Date | null;
}

export function AiSummaryCard({
  summary,
  confidenceScore,
  nextStep,
  deadline,
}: AiSummaryCardProps) {
  return (
    <Card className="border-violet-500/20 bg-gradient-to-br from-violet-600/10 via-[#111827]/80 to-[#111827]/80">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/20">
              <Sparkles className="h-4 w-4 text-violet-400" />
            </div>
            <CardTitle>AI Summary</CardTitle>
          </div>
          {confidenceScore != null && (
            <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-300">
              {Math.round(confidenceScore * 100)}% confidence
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed text-zinc-300">{summary}</p>
        {nextStep && (
          <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="mb-2 flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-violet-400" />
              <span className="text-sm font-medium text-zinc-200">
                Next Step
              </span>
            </div>
            <label className="group flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-transparent accent-violet-500"
              />
              <span className="text-sm text-zinc-400 transition-colors group-hover:text-zinc-200">
                {nextStep}
              </span>
            </label>
            {deadline && (
              <p className="ml-7 mt-2 text-xs text-amber-400">
                Deadline: {formatDate(deadline)}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
