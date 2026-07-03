"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";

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

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/gmail/sync", { method: "POST" });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setSyncing(false);
    }
  };

  return (
    <DashboardShell
      userName={userName}
      userEmail={userEmail}
      onSync={handleSync}
      syncing={syncing}
    >
      {children}
    </DashboardShell>
  );
}
