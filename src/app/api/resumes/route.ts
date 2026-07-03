import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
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
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "uploads", session.user.id);
  await mkdir(uploadDir, { recursive: true });

  const storedName = `${Date.now()}-${file.name}`;
  const filePath = path.join(uploadDir, storedName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  const resume = await db.resume.create({
    data: {
      userId: session.user.id,
      name: name || file.name.replace(/\.[^.]+$/, ""),
      fileName: file.name,
      filePath: `uploads/${session.user.id}/${storedName}`,
      fileSize: file.size,
      mimeType: file.type,
      isDefault: false,
    },
  });

  if (isDefault) {
    await setDefaultResume(session.user.id, resume.id);
    const updated = await db.resume.findUnique({ where: { id: resume.id } });
    return NextResponse.json(updated, { status: 201 });
  }

  return NextResponse.json(resume, { status: 201 });
}
