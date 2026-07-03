import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ResumeUploadForm } from "@/components/dashboard/resume-upload-form";

export default async function ResumesPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const resumes = await db.resume.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
          Resumes
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage resumes and assign them to applications
        </p>
      </div>

      <ResumeUploadForm resumes={resumes} />
    </div>
  );
}
