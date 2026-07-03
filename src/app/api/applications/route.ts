import { NextResponse } from "next/server";
import type { ApplicationStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getDefaultResumeId } from "@/lib/resumes";
import {
  applicationLatestEmailInclude,
  sortApplicationsByLatestActivity,
} from "@/lib/applications";

const VALID_STATUSES: ApplicationStatus[] = [
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
  "NO_RESPONSE",
  "FOLLOW_UP",
];

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const applications = sortApplicationsByLatestActivity(
    await prisma.application.findMany({
      where: { userId: session.user.id },
      include: {
        resume: true,
        ...applicationLatestEmailInclude,
      },
    })
  );

  return NextResponse.json(applications);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    companyName?: string;
    jobTitle?: string;
    roleId?: string;
    latestStatus?: ApplicationStatus;
    appliedDate?: string;
    nextStep?: string;
    resumeId?: string | null;
    aiSummary?: string;
  };

  if (!body.companyName?.trim()) {
    return NextResponse.json(
      { error: "Company name is required" },
      { status: 400 }
    );
  }

  const status =
    body.latestStatus && VALID_STATUSES.includes(body.latestStatus)
      ? body.latestStatus
      : "APPLIED";

  let resumeId = body.resumeId ?? null;
  if (!resumeId) {
    resumeId = await getDefaultResumeId(session.user.id);
  }

  const application = await prisma.application.create({
    data: {
      userId: session.user.id,
      companyName: body.companyName.trim(),
      jobTitle: body.jobTitle?.trim() || null,
      roleId: body.roleId?.trim() || null,
      latestStatus: status,
      appliedDate: body.appliedDate ? new Date(body.appliedDate) : new Date(),
      nextStep: body.nextStep?.trim() || null,
      aiSummary: body.aiSummary?.trim() || "Manually added application",
      resumeId,
    },
    include: { resume: true },
  });

  return NextResponse.json(application, { status: 201 });
}
