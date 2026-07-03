"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail, RefreshCw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

export function SettingsClient() {
  const router = useRouter();
  const [connected, setConnected] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gmail/connect")
      .then((res) => res.json())
      .then((data) => {
        setConnected(data.connected);
        setLastSyncAt(data.lastSyncAt);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await fetch("/api/gmail/connect", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setConnected(data.connected);
        router.refresh();
      }
    } finally {
      setConnecting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      let pageToken: string | undefined;
      let syncJobId: string | undefined;
      let totalProcessed = 0;
      let applicationsRecovered = 0;

      do {
        const res = await fetch("/api/gmail/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pageToken, syncJobId }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          alert(err.error ?? "Sync failed");
          return;
        }

        const data = await res.json();
        totalProcessed = data.totalProcessed ?? totalProcessed + (data.processed ?? 0);
        applicationsRecovered += data.reclassified?.applicationsCreated ?? 0;
        pageToken = data.nextPageToken;
        syncJobId = data.syncJobId;
      } while (pageToken);

      setLastSyncAt(new Date().toISOString());
      router.refresh();
      alert(
        applicationsRecovered > 0
          ? `Sync complete! Processed ${totalProcessed} emails and recovered ${applicationsRecovered} applications.`
          : `Sync complete! Processed ${totalProcessed} emails. Check your dashboard for applications.`
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage Gmail connection and sync preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <Mail className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <CardTitle>Gmail Connection</CardTitle>
              <CardDescription>
                Securely connect Gmail to scan your full inbox history. Every email
                is imported; job-related ones are classified with AI. Tokens are
                encrypted and never exposed to the browser.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-zinc-500">Checking connection...</p>
          ) : connected ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">Gmail connected</span>
            </div>
          ) : (
            <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Gmail not connected. Click below to link your account.
            </p>
          )}

          {lastSyncAt && (
            <p className="text-sm text-zinc-500">
              Last synced: {formatDateTime(lastSyncAt)}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            {!connected && (
              <Button onClick={handleConnect} disabled={connecting}>
                {connecting ? "Connecting..." : "Connect Gmail"}
              </Button>
            )}
            {connected && (
              <Button onClick={handleSync} disabled={syncing}>
                <RefreshCw
                  className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`}
                />
                {syncing ? "Syncing inbox..." : "Run Full Inbox Sync"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <Shield className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <CardTitle>Automatic Sync</CardTitle>
              <CardDescription>
                Scheduled sync runs via cron endpoint. Configure a cron job to call{" "}
                <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs text-violet-300">
                  GET /api/cron/sync
                </code>{" "}
                with your CRON_SECRET.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-400">
            Gmail push notifications via Pub/Sub are supported. Set{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs text-violet-300">
              GMAIL_PUBSUB_TOPIC
            </code>{" "}
            and point your subscription to{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs text-violet-300">
              POST /api/gmail/webhook
            </code>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
