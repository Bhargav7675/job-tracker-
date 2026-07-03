import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncGmailTokensFromAccount } from "@/services/gmail/connect";
import { isGmailConnected } from "@/services/gmail/client";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connected = await syncGmailTokensFromAccount(session.user.id);
  if (!connected) {
    return NextResponse.json(
      { error: "Gmail tokens not found. Please sign in again with Google." },
      { status: 400 }
    );
  }

  const isConnected = await isGmailConnected(session.user.id);
  return NextResponse.json({ connected: isConnected });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connected = await isGmailConnected(session.user.id);
  const gmailAccount = connected
    ? await import("@/lib/db").then(({ db }) =>
        db.gmailAccount.findUnique({
          where: { userId: session.user.id },
          select: { lastSyncAt: true },
        })
      )
    : null;

  return NextResponse.json({
    connected,
    lastSyncAt: gmailAccount?.lastSyncAt ?? null,
    gmailEmail: session.user.email ?? null,
  });
}
