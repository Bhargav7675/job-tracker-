import { google } from "googleapis";
import { db } from "@/lib/db";
import { decryptToken, encryptToken } from "@/lib/crypto";

export async function getGmailClient(userId: string) {
  const gmailAccount = await db.gmailAccount.findUnique({
    where: { userId },
  });

  if (!gmailAccount) {
    throw new Error("Gmail not connected. Please connect your Gmail account.");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  const accessToken = decryptToken(gmailAccount.accessToken);
  const refreshToken = decryptToken(gmailAccount.refreshToken);

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: gmailAccount.tokenExpiresAt?.getTime(),
  });

  oauth2Client.on("tokens", async (tokens) => {
    if (tokens.access_token) {
      await db.gmailAccount.update({
        where: { userId },
        data: {
          accessToken: encryptToken(tokens.access_token),
          ...(tokens.refresh_token && {
            refreshToken: encryptToken(tokens.refresh_token),
          }),
          ...(tokens.expiry_date && {
            tokenExpiresAt: new Date(tokens.expiry_date),
          }),
        },
      });
    }
  });

  return google.gmail({ version: "v1", auth: oauth2Client });
}

export async function storeGmailTokens(
  userId: string,
  accessToken: string,
  refreshToken: string,
  expiresAt?: number | null
) {
  await db.gmailAccount.upsert({
    where: { userId },
    create: {
      userId,
      accessToken: encryptToken(accessToken),
      refreshToken: encryptToken(refreshToken),
      tokenExpiresAt: expiresAt ? new Date(expiresAt) : null,
    },
    update: {
      accessToken: encryptToken(accessToken),
      refreshToken: encryptToken(refreshToken),
      tokenExpiresAt: expiresAt ? new Date(expiresAt) : null,
    },
  });
}

export async function isGmailConnected(userId: string): Promise<boolean> {
  const account = await db.gmailAccount.findUnique({
    where: { userId },
    select: { id: true },
  });
  return !!account;
}
