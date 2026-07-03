import { db } from "@/lib/db";

export async function getDefaultResumeId(userId: string): Promise<string | null> {
  const resume = await db.resume.findFirst({
    where: { userId, isDefault: true },
    select: { id: true },
  });
  return resume?.id ?? null;
}

export async function setDefaultResume(userId: string, resumeId: string) {
  await db.resume.updateMany({
    where: { userId },
    data: { isDefault: false },
  });

  await db.resume.update({
    where: { id: resumeId, userId },
    data: { isDefault: true },
  });

  await db.application.updateMany({
    where: { userId, resumeId: null },
    data: { resumeId },
  });
}
