"use client";

import { CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SyncToastProps {
  message: string | null;
  progress?: number | null;
  onDismiss: () => void;
}

export function SyncToast({ message, progress, onDismiss }: SyncToastProps) {
  if (!message) return null;

  return (
    <div
      className={cn(
        "fixed bottom-24 left-1/2 z-[60] w-[min(90vw,24rem)] -translate-x-1/2",
        "rounded-xl border border-white/10 bg-[#0d1117]/95 p-4 shadow-2xl backdrop-blur-xl",
        "animate-slide-up lg:bottom-6"
      )}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-zinc-200">{message}</p>
          {progress != null && progress < 100 && (
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-violet-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded p-1 text-zinc-500 hover:bg-white/5"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
