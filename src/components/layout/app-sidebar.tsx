"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Briefcase,
  Calendar,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/resumes", label: "Resumes", icon: FileText },
  { href: "/insights", label: "AI Insights", icon: Sparkles },
  { href: "/timeline", label: "Email Timeline", icon: Mail },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface AppSidebarProps {
  open?: boolean;
  onClose?: () => void;
  userName?: string | null;
  userEmail?: string | null;
}

export function AppSidebar({
  open,
  onClose,
  userName,
  userEmail,
}: AppSidebarProps) {
  const pathname = usePathname();
  const initials = (userName ?? userEmail ?? "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.06] bg-[#0a0b12]/98 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            onClick={onClose}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-lg shadow-violet-600/30">
              <Activity className="h-4 w-4 text-white pulse-dot" />
            </div>
            <span className="text-base font-semibold text-zinc-100">
              JobTrack AI
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "sidebar-active text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                )}
              >
                <item.icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-violet-400" : "text-zinc-500"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* AI Assistant Card */}
        <div className="px-3 pb-3">
          <div className="rounded-xl border border-violet-500/30 bg-gradient-to-br from-violet-600/20 to-violet-900/10 p-4 glow-purple-sm">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <span className="text-sm font-medium text-zinc-200">
                AI Assistant
              </span>
              <span className="ml-auto flex items-center gap-1 text-xs text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" />
                Online
              </span>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-zinc-400">
              Ask anything about your applications, interview prep, or follow-ups.
            </p>
            <Button size="sm" className="w-full">
              Ask AI
            </Button>
          </div>
        </div>

        {/* User Profile */}
        <div className="border-t border-white/[0.06] p-4">
          <div className="mb-3 flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-violet-600/20 text-sm text-violet-300">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-200">
                {userName ?? "User"}
              </p>
              <p className="truncate text-xs text-zinc-500">{userEmail}</p>
            </div>
          </div>
          <form action="/api/auth/signout" method="POST">
            <Button
              type="submit"
              variant="ghost"
              className="w-full justify-start gap-2 text-zinc-400 hover:text-zinc-200"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>
    </>
  );
}
