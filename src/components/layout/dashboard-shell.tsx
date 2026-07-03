"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./app-sidebar";
import { TopBar } from "./top-bar";

interface DashboardShellProps {
  children: React.ReactNode;
  userName?: string | null;
  userEmail?: string | null;
  onSync?: () => void;
  syncing?: boolean;
}

const MOBILE_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/applications", label: "Add", icon: Plus, isAction: true },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/settings", label: "More", icon: MoreHorizontal },
];

export function DashboardShell({
  children,
  userName,
  userEmail,
  onSync,
  syncing,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-[#0b0c14]">
      <AppSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={userName}
        userEmail={userEmail}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar
          onMenuClick={() => setSidebarOpen(true)}
          userName={userName}
          onSync={onSync}
          syncing={syncing}
        />
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.06] bg-[#0a0b12]/95 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-around px-2 py-2">
          {MOBILE_NAV.map(({ href, label, icon: Icon, isAction }) => {
            if (isAction) {
              return (
                <Link
                  key="add-action"
                  href={href}
                  className="flex flex-col items-center -mt-5"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg glow-purple">
                    <Icon className="h-6 w-6" />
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
                  "flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors",
                  isActive ? "text-violet-400" : "text-zinc-500"
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
