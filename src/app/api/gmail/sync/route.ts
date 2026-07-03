import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isGmailConnected } from "@/services/gmail/client";
import { syncGmailTokensFromAccount } from "@/services/gmail/connect";
import { markStaleApplications, backfillApplicationMetadata } from "@/services/applications/aggregate";
import { syncGmailBatch, syncGmailForUser, rebuildApplicationsFromEmails } from "@/services/gmail/sync";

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
    mode?: "recent" | "full";
  };

  const useFullInbox = body.full === true || body.mode === "full";
  const syncType = useFullInbox ? "FULL" : "INCREMENTAL";

  try {
    if (body.full) {
      const result = await syncGmailForUser(userId, "FULL");
      await markStaleApplications(userId);
      const rebuilt = await rebuildApplicationsFromEmails(userId);
      await backfillApplicationMetadata(userId);
      return NextResponse.json({ ...result, rebuilt });
    }

    const result = await syncGmailBatch(userId, {
      pageToken: body.pageToken,
      syncJobId: body.syncJobId,
      type: syncType,
    });

    if (!result.hasMore) {
      await markStaleApplications(userId);
      const rebuilt = await rebuildApplicationsFromEmails(userId);
      await backfillApplicationMetadata(userId);
      return NextResponse.json({ ...result, rebuilt });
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
