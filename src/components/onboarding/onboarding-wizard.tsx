"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, RefreshCw, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TrackoraLogo } from "@/components/ui/trackora-logo";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "trackora_onboarded";

const STEPS = [
  {
    title: `Welcome to ${BRAND.name}`,
    description: BRAND.tagline,
    icon: TrackoraLogo,
  },
  {
    title: "Connect Gmail",
    description:
      "Sync your inbox to automatically discover applications, interviews, and rejections.",
    icon: Mail,
  },
  {
    title: "Upload a resume",
    description:
      `Attach resumes so ${BRAND.name} can attribute which version you used per role.`,
    icon: Upload,
  },
  {
    title: "You're all set",
    description:
      "Your dashboard is ready. Sync runs automatically — use Settings anytime to connect Gmail.",
    icon: RefreshCw,
  },
];

export function OnboardingWizard() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (localStorage.getItem(STORAGE_KEY)) {
      setChecking(false);
      return;
    }

    Promise.all([
      fetch("/api/gmail/connect").then((r) => r.json()),
      fetch("/api/applications").then((r) => r.json()),
    ])
      .then(([gmail, apps]) => {
        const hasApps = Array.isArray(apps) && apps.length > 0;
        const gmailConnected = !!gmail?.connected;

        if (hasApps || gmailConnected) {
          localStorage.setItem(STORAGE_KEY, "1");
          setOpen(false);
        } else {
          setOpen(true);
        }
      })
      .catch(() => setOpen(true))
      .finally(() => setChecking(false));
  }, []);

  const finish = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  };

  if (checking) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const Icon = current.icon;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && finish()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-2 flex items-center gap-2">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  i <= step ? "bg-violet-500" : "bg-white/10"
                )}
              />
            ))}
          </div>
          <DialogTitle>{current.title}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center py-6 text-center">
          {step === 0 ? (
            <TrackoraLogo size="lg" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 ring-1 ring-violet-500/25">
              <Icon className="h-7 w-7 text-violet-400" />
            </div>
          )}
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            {current.description}
          </p>
        </div>

        <div className="flex gap-2">
          {step > 0 && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setStep((s) => s - 1)}
            >
              Back
            </Button>
          )}
          {isLast ? (
            <Button className="flex-1" onClick={finish}>
              <Check className="h-4 w-4" />
              Go to dashboard
            </Button>
          ) : (
            <Button
              className="flex-1"
              onClick={() => setStep((s) => s + 1)}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        <button
          type="button"
          onClick={finish}
          className="text-center text-xs text-zinc-600 hover:text-zinc-400"
        >
          Skip for now
        </button>

        {step === 1 && (
          <p className="text-center text-xs text-zinc-600">
            Connect Gmail anytime from{" "}
            <Link href="/settings" className="text-violet-400 hover:underline">
              Settings
            </Link>
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
