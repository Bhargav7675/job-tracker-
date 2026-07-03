import { cn } from "@/lib/utils";

const COMPANY_COLORS: Record<string, string> = {
  Amazon: "bg-orange-500",
  Microsoft: "bg-blue-500",
  Google: "bg-emerald-500",
  Meta: "bg-indigo-500",
  Apple: "bg-slate-400",
  Netflix: "bg-red-600",
  Stripe: "bg-violet-500",
  Airbnb: "bg-rose-500",
};

interface CompanyLogoProps {
  company: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function CompanyLogo({ company, size = "md", className }: CompanyLogoProps) {
  const initials = company
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const bgColor = COMPANY_COLORS[company] ?? "bg-primary";

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg font-semibold text-white",
        bgColor,
        sizeMap[size],
        className
      )}
    >
      {initials}
    </div>
  );
}
