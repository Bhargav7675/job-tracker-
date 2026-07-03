import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildCalendarEvents } from "@/lib/calendar-events";
import { CalendarView } from "@/components/calendar/calendar-view";
import { EmptyState } from "@/components/dashboard/empty-state";

export default async function CalendarPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const applications = await db.application.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      companyName: true,
      jobTitle: true,
      appliedDate: true,
      deadline: true,
      latestStatus: true,
    },
  });

  const events = buildCalendarEvents(applications);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
          Calendar
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Applied dates, deadlines, and interviews from your pipeline
        </p>
      </div>

      {events.length === 0 ? (
        <EmptyState
          title="No events yet"
          description="Sync Gmail to populate applied dates and deadlines on your calendar."
        />
      ) : (
        <CalendarView events={events} />
      )}
    </div>
  );
}
