import { db } from "@/lib/db";
import { getGmailClient } from "./client";
import { fetchMessageBatch } from "./fetch";
import { classifyAndExtractEmail, isLikelyJobEmail } from "@/services/ai/classify";
import {
  findOrCreateApplication,
  updateApplicationFromEmail,
  rebuildApplicationsPerConfirmation,
} from "@/services/applications/aggregate";
import type { Prisma } from "@prisma/client";
import { getGmailSyncBatchSize, getGmailSyncQueryForType } from "@/types";
import type { ParsedEmail } from "@/types";

async function processMessage(userId: string, message: ParsedEmail) {
  const existing = await db.applicationEmail.findUnique({
    where: {
      userId_gmailMessageId: {
        userId,
        gmailMessageId: message.gmailMessageId,
      },
    },
  });

  if (existing) return false;

  const likelyJob = isLikelyJobEmail(message);
  const result = await classifyAndExtractEmail(message, { forceAi: likelyJob });

  if (result.classification === "NOT_RELEVANT") {
    await db.applicationEmail.create({
      data: {
        userId,
        gmailMessageId: message.gmailMessageId,
        gmailThreadId: message.gmailThreadId,
        subject: message.subject,
        sender: message.sender,
        snippet: message.snippet,
        body: message.body.slice(0, 10000),
        receivedAt: message.receivedAt,
        classification: result.classification,
        confidenceScore: result.confidenceScore,
        extractedData: result.extracted as unknown as Prisma.InputJsonValue,
        processed: true,
      },
    });
    return true;
  }

  const application = await findOrCreateApplication(userId, result, message);

  await db.applicationEmail.create({
    data: {
      userId,
      applicationId: application.id,
      gmailMessageId: message.gmailMessageId,
      gmailThreadId: message.gmailThreadId,
      subject: message.subject,
      sender: message.sender,
      snippet: message.snippet,
      body: message.body.slice(0, 10000),
      receivedAt: message.receivedAt,
      classification: result.classification,
      confidenceScore: result.confidenceScore,
      extractedData: result.extracted as unknown as Prisma.InputJsonValue,
      processed: true,
    },
  });

  await updateApplicationFromEmail(
    application.id,
    result,
    message.receivedAt
  );

  return true;
}

async function applyClassificationToStoredEmail(
  userId: string,
  emailId: string,
  message: ParsedEmail,
  result: Awaited<ReturnType<typeof classifyAndExtractEmail>>
) {
  if (result.classification === "NOT_RELEVANT") {
    await db.applicationEmail.update({
      where: { id: emailId },
      data: {
        classification: result.classification,
        confidenceScore: result.confidenceScore,
        extractedData: result.extracted as unknown as Prisma.InputJsonValue,
      },
    });
    return false;
  }

  const application = await findOrCreateApplication(userId, result, message);

  await db.applicationEmail.update({
    where: { id: emailId },
    data: {
      applicationId: application.id,
      classification: result.classification,
      confidenceScore: result.confidenceScore,
      extractedData: result.extracted as unknown as Prisma.InputJsonValue,
    },
  });

  await updateApplicationFromEmail(
    application.id,
    result,
    message.receivedAt
  );

  return true;
}

export async function reclassifyMisclassifiedEmails(userId: string) {
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const candidates = await db.applicationEmail.findMany({
    where: {
      userId,
      receivedAt: { gte: twoWeeksAgo },
      OR: [
        { classification: "NOT_RELEVANT" },
        { applicationId: null, classification: { not: "NOT_RELEVANT" } },
      ],
    },
    orderBy: { receivedAt: "desc" },
  });

  let applicationsCreated = 0;
  let emailsUpdated = 0;

  for (const row of candidates) {
    const message: ParsedEmail = {
      gmailMessageId: row.gmailMessageId,
      gmailThreadId: row.gmailThreadId,
      subject: row.subject,
      sender: row.sender,
      snippet: row.snippet,
      body: row.body ?? "",
      receivedAt: row.receivedAt,
    };

    const shouldForceAi =
      row.classification === "NOT_RELEVANT" || isLikelyJobEmail(message);
    if (!shouldForceAi) continue;

    const result = await classifyAndExtractEmail(message, { forceAi: true });
    if (result.classification === "NOT_RELEVANT") continue;

    const created = await applyClassificationToStoredEmail(
      userId,
      row.id,
      message,
      result
    );
    emailsUpdated++;
    if (created) applicationsCreated++;
  }

  return {
    applicationsCreated,
    emailsUpdated,
    scanned: candidates.length,
  };
}

export async function rebuildApplicationsFromEmails(userId: string) {
  const reclassified = await reclassifyMisclassifiedEmails(userId);
  const rebuilt = await rebuildApplicationsPerConfirmation(userId);
  return { ...reclassified, ...rebuilt };
}

export interface SyncBatchResult {
  processed: number;
  scanned: number;
  hasMore: boolean;
  nextPageToken?: string;
  syncJobId: string;
  totalProcessed: number;
}

export async function syncGmailBatch(
  userId: string,
  options: {
    pageToken?: string;
    syncJobId?: string;
    type?: "FULL" | "INCREMENTAL";
  } = {}
): Promise<SyncBatchResult> {
  const batchSize = getGmailSyncBatchSize();
  let syncJob = options.syncJobId
    ? await db.syncJob.findFirst({
        where: { id: options.syncJobId, userId },
      })
    : null;

  if (!syncJob) {
    syncJob = await db.syncJob.create({
      data: {
        userId,
        type: options.type ?? "FULL",
        status: "RUNNING",
        startedAt: new Date(),
      },
    });
  }

  try {
    const gmail = await getGmailClient(userId);
    const query = getGmailSyncQueryForType(options.type ?? "FULL");
    const { messages, nextPageToken } = await fetchMessageBatch(
      gmail,
      batchSize,
      options.pageToken,
      query
    );

    let processed = 0;
    for (const message of messages) {
      const wasProcessed = await processMessage(userId, message);
      if (wasProcessed) processed++;
    }

    const hasMore = Boolean(nextPageToken);
    const totalProcessed = syncJob.emailsProcessed + processed;

    if (hasMore) {
      await db.syncJob.update({
        where: { id: syncJob.id },
        data: { emailsProcessed: totalProcessed },
      });
    } else {
      await db.gmailAccount.update({
        where: { userId },
        data: { lastSyncAt: new Date() },
      });

      await db.syncJob.update({
        where: { id: syncJob.id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          emailsProcessed: totalProcessed,
        },
      });
    }

    return {
      processed,
      scanned: messages.length,
      hasMore,
      nextPageToken,
      syncJobId: syncJob.id,
      totalProcessed,
    };
  } catch (error) {
    await db.syncJob.update({
      where: { id: syncJob.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
    });
    throw error;
  }
}

export async function syncGmailForUser(
  userId: string,
  type: "FULL" | "INCREMENTAL" = "FULL"
) {
  let pageToken: string | undefined;
  let syncJobId: string | undefined;
  let totalProcessed = 0;
  let totalScanned = 0;

  do {
    const result = await syncGmailBatch(userId, {
      pageToken,
      syncJobId,
      type,
    });
    pageToken = result.nextPageToken;
    syncJobId = result.syncJobId;
    totalProcessed += result.processed;
    totalScanned += result.scanned;
  } while (pageToken);

  return { processed: totalProcessed, total: totalScanned };
}

/**
 * Architecture-ready Gmail push notification handler via Google Pub/Sub.
 * Configure GMAIL_PUBSUB_TOPIC and call setupGmailWatch to enable.
 */
export async function setupGmailWatch(userId: string) {
  const topic = process.env.GMAIL_PUBSUB_TOPIC;
  if (!topic) {
    throw new Error("GMAIL_PUBSUB_TOPIC not configured");
  }

  const gmail = await getGmailClient(userId);

  const watchResponse = await gmail.users.watch({
    userId: "me",
    requestBody: {
      topicName: topic,
      labelIds: ["INBOX"],
    },
  });

  const expiration = watchResponse.data.expiration
    ? new Date(Number(watchResponse.data.expiration))
    : null;

  await db.gmailAccount.update({
    where: { userId },
    data: {
      historyId: watchResponse.data.historyId ?? undefined,
      watchExpiration: expiration,
      pubsubTopic: topic,
    },
  });

  return watchResponse.data;
}

export async function handleGmailPushNotification(
  userId: string,
  historyId: string
) {
  const gmail = await getGmailClient(userId);

  const history = await gmail.users.history.list({
    userId: "me",
    startHistoryId: historyId,
    historyTypes: ["messageAdded"],
  });

  const messageIds =
    history.data.history?.flatMap(
      (h) => h.messagesAdded?.map((m) => m.message?.id).filter(Boolean) ?? []
    ) ?? [];

  for (const messageId of messageIds) {
    if (!messageId) continue;

    const detail = await gmail.users.messages.get({
      userId: "me",
      id: messageId,
      format: "full",
    });

    const { parseGmailMessage } = await import("./fetch");
    const message = parseGmailMessage(detail.data);
    if (!message) continue;

    await processMessage(userId, message);
  }

  await db.syncJob.create({
    data: {
      userId,
      type: "PUSH",
      status: "COMPLETED",
      startedAt: new Date(),
      completedAt: new Date(),
      emailsProcessed: messageIds.length,
    },
  });
}
