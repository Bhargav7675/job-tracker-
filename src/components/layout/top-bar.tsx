"use client";

import { useEffect, useState } from "react";
import { Menu, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TopBarProps {
  onMenuClick?: () => void;
  userName?: string | null;
  onSync?: () => void;
  syncing?: boolean;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function TopBar({
  onMenuClick,
  userName,
  onSync,
  syncing,
}: TopBarProps) {
  const [gmailConnected, setGmailConnected] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/gmail/connect")
      .then((res) => res.json())
      .then((data) => setGmailConnected(data.connected))
      .catch(() => setGmailConnected(false));
  }, []);

  const firstName = userName?.split(" ")[0] ?? "there";

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#06080f]/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-zinc-100 sm:text-xl">
              {getGreeting()}, {firstName}
            </h1>
            <p className="hidden text-xs text-zinc-500 sm:block">
              Here&apos;s your job search overview
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <GmailStatus connected={gmailConnected} />

          {onSync && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onSync}
              disabled={syncing}
              className="hidden sm:inline-flex"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", syncing && "animate-spin")}
              />
              {syncing ? "Syncing..." : "Sync"}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function GmailStatus({ connected }: { connected: boolean | null }) {
  if (connected === null) {
    return (
      <div className="h-8 w-28 animate-pulse rounded-xl bg-white/5 sm:w-52" />
    );
  }

  if (connected) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1.5 sm:gap-3 sm:px-3 sm:py-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <GoogleIcon />
          <span className="hidden text-sm font-medium text-zinc-200 sm:inline">
            Gmail Connected
          </span>
          <span className="text-xs font-medium text-emerald-400 sm:hidden">
            Gmail
          </span>
        </div>
        <div className="hidden h-4 w-px bg-white/10 sm:block" />
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
          <span className="hidden text-xs text-zinc-400 sm:inline">
            Auto-sync ON
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 sm:px-3 sm:py-2">
      <span className="h-2 w-2 rounded-full bg-amber-400" />
      <span className="text-xs font-medium text-amber-300">
        <span className="hidden sm:inline">Gmail Not Connected</span>
        <span className="sm:hidden">Not connected</span>
      </span>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"
      />
    </svg>
  );
}
