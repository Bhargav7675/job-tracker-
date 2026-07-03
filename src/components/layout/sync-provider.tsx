"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SyncToast } from "@/components/layout/sync-toast";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { InstallAppPrompt } from "@/components/layout/install-app-prompt";
import { runGmailSync, shouldAutoSync } from "@/lib/gmail-sync-client";
import { BRAND } from "@/lib/brand";

interface SyncProviderProps {
  children: React.ReactNode;
  userName?: string | null;
  userEmail?: string | null;
}

export function SyncProvider({
  children,
  userName,
  userEmail,
}: SyncProviderProps) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const autoSyncStarted = useRef(false);

  const notifyIfEnabled = useCallback((title: string, body: string) => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      new Notification(title, { body, icon: "/icon.svg" });
    }
  }, []);

  const handleSync = useCallback(
    async (mode: "recent" | "full" = "recent") => {
      setSyncing(true);
      setSyncProgress(10);
      setToastMessage(null);

      const progressTimer = setInterval(() => {
        setSyncProgress((p) => (p != null && p < 85 ? p + 8 : p));
      }, 400);

      try {
        await runGmailSync(mode);
        setSyncProgress(100);
        const msg = "Gmail sync complete — your applications are up to date.";
        setToastMessage(msg);
        notifyIfEnabled(BRAND.name, msg);
        router.refresh();
      } catch (error) {
        console.error("Gmail sync failed:", error);
        setToastMessage("Sync failed. Check Settings and try again.");
      } finally {
        clearInterval(progressTimer);
        setSyncing(false);
        setTimeout(() => setSyncProgress(null), 800);
      }
    },
    [router, notifyIfEnabled]
  );

  useEffect(() => {
    if (autoSyncStarted.current) return;
    autoSyncStarted.current = true;

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }

    fetch("/api/gmail/connect")
      .then((res) => res.json())
      .then((data: { connected?: boolean; lastSyncAt?: string | null }) => {
        if (!data.connected || !shouldAutoSync(data.lastSyncAt ?? null)) {
          return;
        }

        setSyncing(true);
        setSyncProgress(20);
        runGmailSync("recent")
          .then(() => {
            setSyncProgress(100);
            router.refresh();
          })
          .catch((error) => console.error("Auto-sync failed:", error))
          .finally(() => {
            setSyncing(false);
            setTimeout(() => setSyncProgress(null), 600);
          });
      })
      .catch(() => {});
  }, [router]);

  return (
    <>
      <DashboardShell
        userName={userName}
        userEmail={userEmail}
        onSync={() => handleSync("recent")}
        syncing={syncing}
        syncProgress={syncProgress}
      >
        {children}
      </DashboardShell>
      <SyncToast
        message={toastMessage}
        progress={syncProgress}
        onDismiss={() => setToastMessage(null)}
      />
      <OnboardingWizard />
      <InstallAppPrompt />
    </>
  );
}
