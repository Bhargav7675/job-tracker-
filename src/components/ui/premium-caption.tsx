import { cn } from "@/lib/utils";

interface PremiumCaptionProps {
  children: React.ReactNode;
  className?: string;
  variant?: "muted" | "accent" | "badge";
}

export function PremiumCaption({
  children,
  className,
  variant = "muted",
}: PremiumCaptionProps) {
  return (
    <p
      className={cn(
        "text-[10px] font-medium uppercase tracking-[0.22em]",
        variant === "muted" && "text-zinc-500",
        variant === "accent" &&
          "bg-gradient-to-r from-amber-200/80 via-violet-300/90 to-zinc-400 bg-clip-text text-transparent",
        variant === "badge" && "text-amber-300/90",
        className
      )}
    >
      {children}
    </p>
  );
}
