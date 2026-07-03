import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import {
  chatCompletion,
  getActiveAiProvider,
  getAiSetupHint,
} from "@/lib/ai-provider";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { question } = (await request.json()) as { question?: string };
  if (!question?.trim()) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }

  if (!getActiveAiProvider()) {
    return NextResponse.json(
      { error: `AI assistant is not configured. ${getAiSetupHint()}` },
      { status: 503 }
    );
  }

  const userId = session.user.id;
  const [total, statusCounts, recentApps] = await Promise.all([
    db.application.count({ where: { userId } }),
    db.application.groupBy({
      by: ["latestStatus"],
      where: { userId },
      _count: true,
    }),
    db.application.findMany({
      where: { userId },
      select: {
        companyName: true,
        jobTitle: true,
        roleId: true,
        latestStatus: true,
        appliedDate: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 20,
    }),
  ]);

  const statusLine = statusCounts
    .map((s) => `${s.latestStatus}:${s._count}`)
    .join(", ");

  const recentLine = recentApps
    .map((app) => {
      const role = app.jobTitle?.slice(0, 40) ?? app.roleId ?? "—";
      const date = app.appliedDate?.toISOString().slice(0, 10) ?? "—";
      return `${app.companyName} | ${role} | ${app.latestStatus} | ${date}`;
    })
    .join("\n");

  const context = `Total applications: ${total}
Status breakdown: ${statusLine || "none"}
Recent applications (up to 20):
${recentLine || "none"}`;

  try {
    const answer = await chatCompletion({
      messages: [
        {
          role: "system",
          content: `You are a helpful job search assistant for ${BRAND.name}. Answer using the user's application data below. Be concise (2-4 sentences unless they ask for a list). If data is empty, suggest syncing Gmail.

${context}`,
        },
        { role: "user", content: question },
      ],
      temperature: 0.4,
      model:
        process.env.GROQ_CHAT_MODEL ??
        process.env.GROQ_MODEL ??
        "llama-3.1-8b-instant",
    });

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("AI assistant error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { error: `AI assistant unavailable: ${message}` },
      { status: 500 }
    );
  }
}
