"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Calendar,
  LayoutDashboard,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./app-sidebar";
import { TopBar } from "./top-bar";
import { BRAND } from "@/lib/brand";

interface DashboardShellProps {
  children: React.ReactNode;
  userName?: string | null;
  userEmail?: string | null;
  onSync?: () => void;
  syncing?: boolean;
  syncProgress?: number | null;
}

const MOBILE_NAV = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/applications", label: "Apps", icon: Briefcase },
  { href: "/applications/new", label: "Add", icon: Plus, isAction: true },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/settings", label: "More", icon: MoreHorizontal },
];

export function DashboardShell({
  children,
  userName,
  userEmail,
  onSync,
  syncing,
  syncProgress,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="dashboard-bg flex h-full max-h-full w-full flex-col overflow-hidden pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:flex-row">
      <AppSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={userName}
        userEmail={userEmail}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0">
          <TopBar
            onMenuClick={() => setSidebarOpen(true)}
            userName={userName}
            onSync={onSync}
            syncing={syncing}
            syncProgress={syncProgress}
          />
        </div>

        <main className="app-scroll min-h-0 flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-6">
          <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            {children}
          </div>
          <footer className="mx-auto hidden max-w-7xl px-4 pb-8 pt-2 text-center text-xs text-zinc-600 sm:block sm:px-6 lg:px-8">
            {BRAND.name} · {BRAND.tagline}
          </footer>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-[#0b0c14]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-around px-1 py-1.5">
          {MOBILE_NAV.map(({ href, label, icon: Icon, isAction }) => {
            if (isAction) {
              return (
                <Link
                  key="add-action"
                  href={href}
                  className="flex flex-col items-center -mt-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg glow-purple">
                    <Icon className="h-5 w-5" />
                  </div>
                </Link>
              );
            }
            const isActive =
              href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-[10px] font-medium transition-colors",
                  isActive ? "text-violet-400" : "text-zinc-500"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "text-violet-400")} />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
