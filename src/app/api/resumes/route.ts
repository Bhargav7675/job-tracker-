import { mkdir, writeFile } from "fs/promises";
import path from "path";
import os from "os";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { setDefaultResume } from "@/lib/resumes";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resumes = await db.resume.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(resumes);
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const name = (formData.get("name") as string) || "Resume";
    const isDefault = formData.get("isDefault") === "true";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF and Word documents are allowed" },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large (max 5MB)" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const storedName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    let filePath = `resumes/${session.user.id}/${storedName}`;
    try {
      const baseDir = process.env.VERCEL
        ? path.join(os.tmpdir(), "trackora-uploads", session.user.id)
        : path.join(process.cwd(), "uploads", session.user.id);
      await mkdir(baseDir, { recursive: true });
      const diskPath = path.join(baseDir, storedName);
      await writeFile(diskPath, buffer);
      filePath = process.env.VERCEL ? `vercel-tmp://${storedName}` : `uploads/${session.user.id}/${storedName}`;
    } catch {
      filePath = `metadata://${file.name}`;
    }

    const existingCount = await db.resume.count({
      where: { userId: session.user.id },
    });
    const shouldBeDefault = isDefault || existingCount === 0;

    const resume = await db.resume.create({
      data: {
        userId: session.user.id,
        name: name || file.name.replace(/\.[^.]+$/, ""),
        fileName: file.name,
        filePath,
        fileSize: file.size,
        mimeType: file.type,
        isDefault: false,
      },
    });

    if (shouldBeDefault) {
      await setDefaultResume(session.user.id, resume.id);
      const updated = await db.resume.findUnique({ where: { id: resume.id } });
      return NextResponse.json(updated, { status: 201 });
    }

    return NextResponse.json(resume, { status: 201 });
  } catch (error) {
    console.error("Resume upload error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload resume. Please try again.",
      },
      { status: 500 }
    );
  }
}
