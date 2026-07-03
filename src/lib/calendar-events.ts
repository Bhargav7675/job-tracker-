import type { Application } from "@prisma/client";

export type CalendarEventType = "applied" | "deadline" | "interview";

export interface CalendarEvent {
  id: string;
  applicationId: string;
  title: string;
  company: string;
  date: Date;
  type: CalendarEventType;
}

export function buildCalendarEvents(
  applications: Pick<
    Application,
    "id" | "companyName" | "jobTitle" | "appliedDate" | "deadline" | "latestStatus"
  >[]
): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  for (const app of applications) {
    if (app.appliedDate) {
      events.push({
        id: `${app.id}-applied`,
        applicationId: app.id,
        title: app.jobTitle ? `Applied · ${app.jobTitle}` : "Applied",
        company: app.companyName,
        date: new Date(app.appliedDate),
        type: "applied",
      });
    }

    if (app.deadline) {
      events.push({
        id: `${app.id}-deadline`,
        applicationId: app.id,
        title: app.jobTitle ? `Deadline · ${app.jobTitle}` : "Deadline",
        company: app.companyName,
        date: new Date(app.deadline),
        type: "deadline",
      });
    }

    if (app.latestStatus === "INTERVIEW" && app.appliedDate) {
      events.push({
        id: `${app.id}-interview`,
        applicationId: app.id,
        title: app.jobTitle ? `Interview · ${app.jobTitle}` : "Interview",
        company: app.companyName,
        date: new Date(app.appliedDate),
        type: "interview",
      });
    }
  }

  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}
