import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { handleGmailPushNotification } from "@/services/gmail/sync";

// Gmail Pub/Sub push notification webhook (architecture-ready)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = JSON.parse(
      Buffer.from(body.message?.data ?? "", "base64").toString()
    );

    const { emailAddress, historyId } = data;

    if (!emailAddress || !historyId) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { email: emailAddress },
      select: { id: true },
    });

    if (user) {
      await handleGmailPushNotification(user.id, historyId);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
