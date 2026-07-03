"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, Mail, RefreshCw, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { runGmailSync } from "@/lib/gmail-sync-client";
import { SyncToast } from "@/components/layout/sync-toast";
import { ColorPicker } from "@/components/theme/color-picker";
import { BRAND } from "@/lib/brand";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function SettingsClient() {
  const router = useRouter();
  const [connected, setConnected] = useState(false);
  const [gmailEmail, setGmailEmail] = useState<string | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    fetch("/api/gmail/connect")
      .then((res) => res.json())
      .then((gmail) => {
        setConnected(gmail.connected);
        setGmailEmail(gmail.gmailEmail ?? null);
        setLastSyncAt(gmail.lastSyncAt);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        (navigator as Navigator & { standalone?: boolean }).standalone === true);
    setIsStandalone(standalone);

    const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !(window as Window & { MSStream?: unknown }).MSStream;
    setIsIos(ios);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await fetch("/api/gmail/connect", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setConnected(data.connected);
        router.refresh();
        setToast("Gmail connected successfully.");
      }
    } finally {
      setConnecting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await runGmailSync("full");
      setLastSyncAt(new Date().toISOString());
      router.refresh();
      const total = result.totalProcessed ?? result.processed ?? 0;
      setToast(
        `Sync complete — ${total} emails processed. Your dashboard is up to date.`
      );
    } catch {
      setToast("Sync failed. Please try again in a moment.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <div className="text-center sm:text-left">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Gmail sync and appearance preferences
        </p>
      </div>

      <ColorPicker />

      <Card className="glass-card border-violet-500/10">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-500/20">
              <Smartphone className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <CardTitle>Use as an app</CardTitle>
              <CardDescription>
                Install {BRAND.name} on your phone or computer for full-screen
                access and a home-screen icon.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {isStandalone ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              You&apos;re already using {BRAND.name} as an installed app.
            </div>
          ) : isIos ? (
            <p className="text-sm leading-relaxed text-zinc-400">
              On iPhone/iPad: open this site in Safari, tap{" "}
              <span className="font-medium text-zinc-200">Share</span>, then{" "}
              <span className="font-medium text-zinc-200">Add to Home Screen</span>.
            </p>
          ) : installPrompt ? (
            <Button
              onClick={async () => {
                await installPrompt.prompt();
                const choice = await installPrompt.userChoice;
                if (choice.outcome === "accepted") {
                  setInstallPrompt(null);
                  setToast(`${BRAND.name} installed on your device.`);
                }
              }}
            >
              <Download className="h-4 w-4" />
              Install app
            </Button>
          ) : (
            <p className="text-sm leading-relaxed text-zinc-400">
              On Chrome or Edge: open the browser menu and choose{" "}
              <span className="font-medium text-zinc-200">Install app</span> or{" "}
              <span className="font-medium text-zinc-200">Add to Home screen</span>.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card border-violet-500/10">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-blue-500/10 ring-1 ring-violet-500/20">
              <Mail className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <CardTitle>Gmail</CardTitle>
              <CardDescription>
                Import applications, interviews, and updates from your inbox
                automatically.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {loading ? (
            <p className="text-sm text-zinc-500">Checking connection...</p>
          ) : connected ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-4">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="text-sm font-medium">Connected</span>
              </div>
              {gmailEmail && (
                <p className="mt-1 pl-7 text-sm text-emerald-200/90">
                  {gmailEmail}
                </p>
              )}
              {lastSyncAt && (
                <p className="mt-2 pl-7 text-xs text-emerald-200/60">
                  Last synced {formatDateTime(lastSyncAt)}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-4 text-sm text-amber-200">
              Connect Gmail to start tracking your applications.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {!connected ? (
              <Button onClick={handleConnect} disabled={connecting} size="lg">
                {connecting ? "Connecting..." : "Connect Gmail"}
              </Button>
            ) : (
              <Button onClick={handleSync} disabled={syncing} size="lg">
                <RefreshCw
                  className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`}
                />
                {syncing ? "Syncing..." : "Sync inbox now"}
              </Button>
            )}
          </div>

          {connected && (
            <p className="text-xs leading-relaxed text-zinc-600">
              Your inbox syncs automatically while you use {BRAND.name}. Use sync
              now to pull in the latest emails immediately.
            </p>
          )}
        </CardContent>
      </Card>

      <SyncToast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
