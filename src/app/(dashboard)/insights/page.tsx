import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-100">AI Insights</h2>
        <p className="text-sm text-zinc-500">
          AI-generated insights about your job search
        </p>
      </div>
      <Card className="border-violet-500/20 bg-gradient-to-br from-violet-600/10 to-transparent">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-400" />
            <CardTitle>Search Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-zinc-400">
            Your response rate is above average for senior engineering roles.
            Focus on completing pending assessments and preparing for upcoming
            interviews. Consider following up on applications with no response
            after 30 days.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
