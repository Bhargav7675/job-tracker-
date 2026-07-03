import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

interface TrackoraLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showGlow?: boolean;
}

const sizeMap = {
  sm: 32,
  md: 40,
  lg: 56,
  xl: 96,
};

export function TrackoraLogo({
  size = "md",
  className,
  showGlow = true,
}: TrackoraLogoProps) {
  const px = sizeMap[size];

  return (
    <Image
      src="/icon.png"
      alt={BRAND.name}
      width={px}
      height={px}
      className={cn(
        "shrink-0 rounded-xl object-contain",
        showGlow && "drop-shadow-[0_0_16px_rgba(var(--brand-rgb),0.4)]",
        className
      )}
      priority
    />
  );
}
