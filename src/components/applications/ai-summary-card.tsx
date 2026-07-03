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
    <Card className="overflow-hidden border-violet-500/25 bg-gradient-to-br from-violet-600/12 via-[#0d1117] to-[#0d1117]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.12),transparent_60%)]" />
      <CardHeader className="relative pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/25 ring-1 ring-violet-500/30">
              <Sparkles className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <CardTitle>AI Summary</CardTitle>
              <p className="mt-0.5 text-xs text-zinc-500">
                Generated from email analysis
              </p>
            </div>
          </div>
          {confidenceScore != null && (
            <span className="shrink-0 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-300">
              {Math.round(confidenceScore * 100)}%
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="relative space-y-4">
        <p className="text-sm leading-relaxed text-zinc-300">{summary}</p>
        {nextStep && (
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="mb-2 flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-violet-400" />
              <span className="text-sm font-medium text-zinc-200">
                Next Action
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
              <p className="ml-7 mt-2 text-xs font-medium text-amber-400">
                Deadline: {formatDate(deadline)}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
