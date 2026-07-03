import { NextResponse } from "next/server";
import OpenAI from "openai";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { question } = (await request.json()) as { question?: string };
  if (!question?.trim()) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }

  const applications = await db.application.findMany({
    where: { userId: session.user.id },
    include: {
      resume: { select: { name: true } },
      emails: {
        orderBy: { receivedAt: "desc" },
        take: 3,
        select: { subject: true, classification: true, receivedAt: true },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  const context = applications.map((app) => ({
    company: app.companyName,
    role: app.jobTitle,
    status: app.latestStatus,
    applied: app.appliedDate?.toISOString().slice(0, 10),
    nextStep: app.nextStep,
    resume: app.resume?.name,
    recentEmails: app.emails.map((e) => ({
      subject: e.subject,
      type: e.classification,
      date: e.receivedAt.toISOString().slice(0, 10),
    })),
  }));

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a helpful job search assistant for JobTrack AI. Answer using the user's application data. Be concise, actionable, and specific. If data is empty, say so and suggest syncing Gmail or adding applications manually.

Application data:
${JSON.stringify(context, null, 2)}`,
        },
        { role: "user", content: question },
      ],
      temperature: 0.4,
    });

    const answer =
      response.choices[0]?.message?.content ??
      "I couldn't generate a response. Please try again.";

    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json(
      { error: "AI assistant unavailable. Check OPENAI_API_KEY." },
      { status: 500 }
    );
  }
}
