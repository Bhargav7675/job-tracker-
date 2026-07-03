import type { Application, ApplicationEmail } from "@prisma/client";

type ApplicationWithLatestEmail = Application & {
  emails?: Pick<ApplicationEmail, "receivedAt">[];
};

export function getApplicationLatestActivityDate(
  app: ApplicationWithLatestEmail
): Date {
  const latestEmail = app.emails?.[0]?.receivedAt;
  if (latestEmail) return new Date(latestEmail);
  if (app.appliedDate) return new Date(app.appliedDate);
  return new Date(app.updatedAt);
}

export function sortApplicationsByLatestActivity<T extends ApplicationWithLatestEmail>(
  apps: T[]
): T[] {
  return [...apps].sort(
    (a, b) =>
      getApplicationLatestActivityDate(b).getTime() -
      getApplicationLatestActivityDate(a).getTime()
  );
}

export const applicationLatestEmailInclude = {
  emails: {
    orderBy: { receivedAt: "desc" as const },
    take: 1,
    select: { receivedAt: true },
  },
};
