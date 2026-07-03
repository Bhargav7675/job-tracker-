import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApplicationTimeline } from "@/components/dashboard/application-timeline";

export default async function TimelinePage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const emails = await db.applicationEmail.findMany({
    where: { userId: session.user.id },
    orderBy: { receivedAt: "desc" },
    take: 20,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-100">Email Timeline</h2>
        <p className="text-sm text-zinc-500">
          All job-related emails across applications
        </p>
      </div>
      {emails.length === 0 ? (
        <p className="text-sm text-zinc-500">
          No emails synced yet. Connect Gmail and run a sync to get started.
        </p>
      ) : (
        <ApplicationTimeline emails={emails} />
      )}
    </div>
  );
}
