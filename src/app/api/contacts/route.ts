import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const emails = await db.applicationEmail.findMany({
    where: {
      application: { userId: session.user.id },
    },
    select: {
      sender: true,
      subject: true,
      receivedAt: true,
      application: {
        select: { companyName: true, id: true },
      },
    },
    orderBy: { receivedAt: "desc" },
    take: 500,
  });

  const contactMap = new Map<
    string,
    {
      email: string;
      name: string;
      company: string;
      applicationId: string;
      lastContact: Date;
      count: number;
    }
  >();

  for (const email of emails) {
    if (!email.application) continue;

    const match = email.sender.match(/^([^<]+)?<?([^>@\s]+@[^>\s]+)>?/);
    const address = (match?.[2] ?? email.sender).trim().toLowerCase();
    if (
      address.includes("noreply") ||
      address.includes("no-reply") ||
      address.includes("donotreply")
    ) {
      continue;
    }

    const name = (match?.[1] ?? address.split("@")[0])
      .replace(/"/g, "")
      .trim();

    const existing = contactMap.get(address);
    if (existing) {
      existing.count++;
      if (email.receivedAt > existing.lastContact) {
        existing.lastContact = email.receivedAt;
      }
    } else {
      contactMap.set(address, {
        email: address,
        name: name || address,
        company: email.application.companyName,
        applicationId: email.application.id,
        lastContact: email.receivedAt,
        count: 1,
      });
    }
  }

  const contacts = Array.from(contactMap.values()).sort(
    (a, b) => b.lastContact.getTime() - a.lastContact.getTime()
  );

  return NextResponse.json(contacts);
}
