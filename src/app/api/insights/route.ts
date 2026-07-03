import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { chatCompletion, getActiveAiProvider } from "@/lib/ai-provider";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!getActiveAiProvider()) {
    return NextResponse.json({
      insights: [
        "Connect Groq or Gemini in Settings to unlock AI-generated insights.",
        "Your application data is synced — insights will personalize once AI is configured.",
      ],
      generated: false,
    });
  }

  const userId = session.user.id;
  const [apps, statusCounts, staleCount] = await Promise.all([
    db.application.findMany({
      where: { userId },
      select: {
        companyName: true,
        jobTitle: true,
        latestStatus: true,
        appliedDate: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
    db.application.groupBy({
      by: ["latestStatus"],
      where: { userId },
      _count: true,
    }),
    db.application.count({
      where: {
        userId,
        latestStatus: "APPLIED",
        updatedAt: { lt: new Date(Date.now() - 14 * 86400000) },
      },
    }),
  ]);

  const summary = `Total: ${apps.length}+ apps. Status: ${statusCounts.map((s) => `${s.latestStatus}:${s._count}`).join(", ")}. Stale (14d+ no update): ${staleCount}. Recent: ${apps.slice(0, 10).map((a) => `${a.companyName}(${a.latestStatus})`).join(", ")}`;

  try {
    const raw = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are ${BRAND.name} insights engine. Return JSON: { "insights": string[] } with exactly 4 concise, actionable bullet insights (max 20 words each) for a job seeker. Be specific to their data.`,
        },
        { role: "user", content: summary },
      ],
      jsonMode: true,
      temperature: 0.5,
    });

    const parsed = JSON.parse(raw) as { insights?: string[] };
    return NextResponse.json({
      insights: parsed.insights ?? [],
      generated: true,
    });
  } catch {
    return NextResponse.json({
      insights: [
        `You're tracking ${statusCounts.reduce((n, s) => n + s._count, 0)} applications across ${new Set(apps.map((a) => a.companyName)).size} companies.`,
        staleCount > 0
          ? `${staleCount} applications haven't moved in 2+ weeks — consider following up.`
          : "Most applications are recently active — keep momentum going.",
        statusCounts.find((s) => s.latestStatus === "INTERVIEW")
          ? "You have interviews in progress — prioritize prep for those companies."
          : "No interviews yet — tailor resumes and follow up on top applications.",
        "Run a full Gmail sync weekly to keep your pipeline current.",
      ],
      generated: false,
    });
  }
}
