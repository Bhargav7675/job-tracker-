import { InsightsClient } from "@/components/insights/insights-client";
import { BRAND } from "@/lib/brand";

export default function InsightsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
          AI Insights
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Personalized recommendations from your pipeline
        </p>
      </div>
      <InsightsClient />
    </div>
  );
}
