import { db } from "@/lib/db";
import { encryptToken } from "@/lib/crypto";

export async function syncGmailTokensFromAccount(userId: string) {
  const account = await db.account.findFirst({
    where: {
      userId,
      provider: "google",
    },
  });

  if (!account?.access_token || !account?.refresh_token) {
    return false;
  }

  await db.gmailAccount.upsert({
    where: { userId },
    create: {
      userId,
      accessToken: encryptToken(account.access_token),
      refreshToken: encryptToken(account.refresh_token),
      tokenExpiresAt: account.expires_at
        ? new Date(account.expires_at * 1000)
        : null,
    },
    update: {
      accessToken: encryptToken(account.access_token),
      refreshToken: encryptToken(account.refresh_token),
      tokenExpiresAt: account.expires_at
        ? new Date(account.expires_at * 1000)
        : null,
    },
  });

  return true;
}
