export type GmailSyncMode = "recent" | "full";

export interface GmailSyncResult {
  processed?: number;
  totalProcessed?: number;
  reclassified?: {
    applicationsCreated: number;
    emailsUpdated: number;
    scanned: number;
  };
}

export async function runGmailSync(
  mode: GmailSyncMode = "recent"
): Promise<GmailSyncResult> {
  if (mode === "full") {
    const res = await fetch("/api/gmail/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full: true }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? "Sync failed");
    }

    return res.json() as Promise<GmailSyncResult>;
  }

  let pageToken: string | undefined;
  let syncJobId: string | undefined;
  let totalProcessed = 0;
  let reclassified: GmailSyncResult["reclassified"];

  do {
    const res = await fetch("/api/gmail/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageToken, syncJobId, mode: "recent" }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? "Sync failed");
    }

    const data = (await res.json()) as GmailSyncResult & {
      nextPageToken?: string;
      syncJobId?: string;
      processed?: number;
    };

    totalProcessed =
      data.totalProcessed ?? totalProcessed + (data.processed ?? 0);
    reclassified = data.reclassified ?? reclassified;
    pageToken = data.nextPageToken;
    syncJobId = data.syncJobId;
  } while (pageToken);

  return { totalProcessed, reclassified };
}

const AUTO_SYNC_INTERVAL_MS = 10 * 60 * 1000;

export function shouldAutoSync(lastSyncAt: string | null): boolean {
  if (!lastSyncAt) return true;
  const last = new Date(lastSyncAt).getTime();
  return Date.now() - last > AUTO_SYNC_INTERVAL_MS;
}
