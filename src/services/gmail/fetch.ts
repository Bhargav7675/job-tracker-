import type { gmail_v1 } from "googleapis";
import type { ParsedEmail } from "@/types";
import { getGmailSyncQuery } from "@/types";

function decodeBase64Url(data: string): string {
  const normalized = data.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(normalized, "base64").toString("utf-8");
}

function extractBody(payload: gmail_v1.Schema$MessagePart | undefined): string {
  if (!payload) return "";

  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === "text/plain" && part.body?.data) {
        return decodeBase64Url(part.body.data);
      }
    }
    for (const part of payload.parts) {
      if (part.mimeType === "text/html" && part.body?.data) {
        const html = decodeBase64Url(part.body.data);
        return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      }
    }
    for (const part of payload.parts) {
      const nested = extractBody(part);
      if (nested) return nested;
    }
  }

  return "";
}

function parseSender(from: string): string {
  const match = from.match(/<([^>]+)>/);
  return match ? match[1] : from;
}

export function parseGmailMessage(
  message: gmail_v1.Schema$Message
): ParsedEmail | null {
  if (!message.id || !message.threadId) return null;

  const headers = message.payload?.headers ?? [];
  const getHeader = (name: string) =>
    headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ??
    "";

  const subject = getHeader("Subject");
  const from = getHeader("From");
  const dateStr = getHeader("Date");
  const receivedAt = dateStr ? new Date(dateStr) : new Date();

  return {
    gmailMessageId: message.id,
    gmailThreadId: message.threadId,
    subject,
    sender: parseSender(from),
    snippet: message.snippet ?? "",
    body: extractBody(message.payload),
    receivedAt,
  };
}

export async function fetchJobApplicationMessages(
  gmail: gmail_v1.Gmail,
  maxResults = 100,
  pageToken?: string,
  query?: string
): Promise<{ messages: ParsedEmail[]; nextPageToken?: string }> {
  const listResponse = await gmail.users.messages.list({
    userId: "me",
    q: query ?? getGmailSyncQuery(),
    maxResults,
    pageToken,
  });

  const messageIds = listResponse.data.messages ?? [];
  const messages: ParsedEmail[] = [];

  for (const item of messageIds) {
    if (!item.id) continue;

    const detail = await gmail.users.messages.get({
      userId: "me",
      id: item.id,
      format: "full",
    });

    const parsed = parseGmailMessage(detail.data);
    if (parsed) {
      messages.push(parsed);
    }
  }

  return {
    messages,
    nextPageToken: listResponse.data.nextPageToken ?? undefined,
  };
}

export async function fetchMessageBatch(
  gmail: gmail_v1.Gmail,
  maxResults: number,
  pageToken?: string,
  query?: string
): Promise<{ messages: ParsedEmail[]; nextPageToken?: string }> {
  return fetchJobApplicationMessages(gmail, maxResults, pageToken, query);
}

export async function fetchAllJobApplicationMessages(
  gmail: gmail_v1.Gmail,
  onProgress?: (count: number) => void,
  query?: string
): Promise<ParsedEmail[]> {
  const allMessages: ParsedEmail[] = [];
  let pageToken: string | undefined;

  do {
    const { messages, nextPageToken } = await fetchJobApplicationMessages(
      gmail,
      50,
      pageToken,
      query
    );
    allMessages.push(...messages);
    onProgress?.(allMessages.length);
    pageToken = nextPageToken;
  } while (pageToken);

  return allMessages;
}
