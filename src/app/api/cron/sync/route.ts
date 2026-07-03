import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { syncGmailForUser, rebuildApplicationsFromEmails } from "@/services/gmail/sync";
import { markStaleApplications, backfillApplicationMetadata } from "@/services/applications/aggregate";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const gmailAccounts = await db.gmailAccount.findMany({
    select: { userId: true },
  });

  const results = [];

  for (const account of gmailAccounts) {
    try {
      const result = await syncGmailForUser(account.userId, "INCREMENTAL");
      await markStaleApplications(account.userId);
      await rebuildApplicationsFromEmails(account.userId);
      await backfillApplicationMetadata(account.userId);
      results.push({ userId: account.userId, ...result, success: true });
    } catch (error) {
      results.push({
        userId: account.userId,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({ synced: results.length, results });
}
