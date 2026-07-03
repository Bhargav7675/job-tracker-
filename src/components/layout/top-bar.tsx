"use client";

import { useEffect, useState } from "react";
import { Menu, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.06] bg-[#0b0c14]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
            {getGreeting()}, {firstName} 👋
          </h1>
          <p className="hidden text-xs text-zinc-500 sm:block">
            Here&apos;s your job search overview
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {gmailConnected === null ? (
          <div className="hidden h-8 w-48 animate-pulse rounded-full bg-white/5 sm:block" />
        ) : gmailConnected ? (
          <div className="hidden items-center gap-3 rounded-xl border border-white/[0.08] bg-[#12141f] px-3 py-2 sm:flex">
            <div className="flex items-center gap-2">
              <GoogleIcon />
              <span className="text-sm font-medium text-zinc-200">
                Gmail Connected
              </span>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
              <span className="text-xs text-zinc-400">Auto-sync is ON</span>
            </div>
          </div>
        ) : (
          <div className="hidden items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 sm:flex">
            <span className="text-xs font-medium text-amber-300">
              Gmail Not Connected
            </span>
          </div>
        )}

        {onSync && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onSync}
            disabled={syncing}
            className="hidden sm:inline-flex"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
            />
            {syncing ? "Syncing..." : "Sync"}
          </Button>
        )}
      </div>
    </header>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"
      />
    </svg>
  );
}
