import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isGmailConnected } from "@/services/gmail/client";
import { syncGmailBatch, syncGmailForUser, reclassifyMisclassifiedEmails } from "@/services/gmail/sync";
import { syncGmailTokensFromAccount } from "@/services/gmail/connect";
import { markStaleApplications } from "@/services/applications/aggregate";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  let connected = await isGmailConnected(userId);
  if (!connected) {
    await syncGmailTokensFromAccount(userId);
    connected = await isGmailConnected(userId);
  }

  if (!connected) {
    return NextResponse.json(
      { error: "Gmail not connected. Please connect Gmail in Settings." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    pageToken?: string;
    syncJobId?: string;
    full?: boolean;
  };

  try {
    if (body.full) {
      const result = await syncGmailForUser(userId, "FULL");
      await markStaleApplications(userId);
      const reclassified = await reclassifyMisclassifiedEmails(userId);
      return NextResponse.json({ ...result, reclassified });
    }

    const result = await syncGmailBatch(userId, {
      pageToken: body.pageToken,
      syncJobId: body.syncJobId,
      type: "FULL",
    });

    if (!result.hasMore) {
      await markStaleApplications(userId);
      const reclassified = await reclassifyMisclassifiedEmails(userId);
      return NextResponse.json({ ...result, reclassified });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Sync failed",
      },
      { status: 500 }
    );
  }
}
