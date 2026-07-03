"use client";

import { Check, Palette } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { THEME_OPTIONS } from "@/lib/theme";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";

export function ColorPicker() {
  const { theme, setTheme } = useTheme();

  return (
    <Card className="glass-card border-violet-500/10">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-500/20">
            <Palette className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <CardTitle>Accent color</CardTitle>
            <CardDescription>
              Choose the highlight color for buttons, charts, and navigation.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
          {THEME_OPTIONS.map((option) => {
            const selected = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                className={cn(
                  "group flex flex-col items-center gap-2 rounded-xl border p-3 transition-all",
                  selected
                    ? "border-violet-500/40 bg-violet-500/10 ring-1 ring-violet-500/30"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]"
                )}
                aria-pressed={selected}
                aria-label={`${option.label} theme`}
              >
                <span
                  className={cn(
                    "relative flex h-9 w-9 items-center justify-center rounded-full shadow-lg transition-transform group-hover:scale-105",
                    selected && "ring-2 ring-white/40 ring-offset-2 ring-offset-[#0d1117]"
                  )}
                  style={{
                    background: `linear-gradient(135deg, ${option.swatch}, ${option.vars.brand700})`,
                    boxShadow: `0 8px 20px rgba(${option.vars.brandRgb}, 0.35)`,
                  }}
                >
                  {selected && <Check className="h-4 w-4 text-white" />}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    selected ? "text-zinc-200" : "text-zinc-500"
                  )}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
