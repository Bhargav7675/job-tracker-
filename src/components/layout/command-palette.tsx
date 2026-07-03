"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Calendar,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/insights", label: "AI Insights", icon: Sparkles },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SearchApp {
  id: string;
  companyName: string;
  jobTitle: string | null;
  latestStatus: string;
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [apps, setApps] = useState<SearchApp[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    setLoading(true);
    fetch("/api/applications")
      .then((r) => r.json())
      .then((data) => setApps(Array.isArray(data) ? data : []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false));
  }, [open]);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router]
  );

  const q = query.toLowerCase().trim();
  const filteredNav = NAV_ITEMS.filter((n) =>
    n.label.toLowerCase().includes(q)
  );
  const filteredApps = apps
    .filter(
      (a) =>
        !q ||
        a.companyName.toLowerCase().includes(q) ||
        (a.jobTitle?.toLowerCase().includes(q) ?? false)
    )
    .slice(0, 8);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-zinc-500 transition-colors hover:border-violet-500/20 hover:text-zinc-300 sm:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search...</span>
        <kbd className="ml-4 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden">
          <DialogHeader className="border-b border-white/[0.06] p-4">
            <DialogTitle className="sr-only">Command palette</DialogTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search applications, pages..."
                className="border-0 bg-transparent pl-10 focus-visible:ring-0"
                autoFocus
              />
            </div>
          </DialogHeader>

          <div className="max-h-80 overflow-y-auto p-2">
            {filteredNav.length > 0 && (
              <section className="mb-2">
                <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                  Pages
                </p>
                {filteredNav.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => go(item.href)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5"
                  >
                    <item.icon className="h-4 w-4 text-zinc-500" />
                    {item.label}
                  </button>
                ))}
              </section>
            )}

            <section>
              <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Applications
              </p>
              {loading ? (
                <p className="px-3 py-4 text-sm text-zinc-500">Loading...</p>
              ) : filteredApps.length === 0 ? (
                <p className="px-3 py-4 text-sm text-zinc-500">
                  No applications found
                </p>
              ) : (
                filteredApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => go(`/applications/${app.id}`)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-white/5"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-200">
                        {app.companyName}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {app.jobTitle ?? "Role not specified"}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] text-zinc-600">
                      {app.latestStatus.replace(/_/g, " ")}
                    </span>
                  </button>
                ))
              )}
            </section>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
