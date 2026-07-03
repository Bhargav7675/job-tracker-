import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-violet-500/35 bg-violet-500/15 text-violet-300",
        secondary: "border-white/10 bg-white/5 text-zinc-400",
        outline: "border-white/10 text-zinc-300",
        success: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
        warning: "border-amber-500/35 bg-amber-500/15 text-amber-300",
        danger: "border-red-500/35 bg-red-500/15 text-red-300",
        info: "border-blue-500/35 bg-blue-500/15 text-blue-300",
        cyan: "border-cyan-500/35 bg-cyan-500/15 text-cyan-300",
        purple: "border-purple-500/35 bg-purple-500/15 text-purple-300",
        muted: "border-zinc-600/40 bg-zinc-800/60 text-zinc-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
