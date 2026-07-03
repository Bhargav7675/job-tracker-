"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const COMPANY_DOMAINS: Record<string, string> = {
  Amazon: "amazon.com",
  "Amazon Web Services": "amazon.com",
  AWS: "amazon.com",
  Microsoft: "microsoft.com",
  Google: "google.com",
  Meta: "meta.com",
  Apple: "apple.com",
  Netflix: "netflix.com",
  Stripe: "stripe.com",
  Airbnb: "airbnb.com",
  NVIDIA: "nvidia.com",
  Anthropic: "anthropic.com",
  Workday: "workday.com",
  Salesforce: "salesforce.com",
  Databricks: "databricks.com",
  Uber: "uber.com",
  Lyft: "lyft.com",
  Coinbase: "coinbase.com",
  Robinhood: "robinhood.com",
  Palantir: "palantir.com",
  Snowflake: "snowflake.com",
  Oracle: "oracle.com",
  IBM: "ibm.com",
  Intel: "intel.com",
  Adobe: "adobe.com",
  Spotify: "spotify.com",
  TikTok: "tiktok.com",
  ByteDance: "bytedance.com",
  LinkedIn: "linkedin.com",
  Twitter: "twitter.com",
  X: "x.com",
  Shopify: "shopify.com",
  DoorDash: "doordash.com",
  Instacart: "instacart.com",
  Pinterest: "pinterest.com",
  Snap: "snap.com",
  Snapchat: "snap.com",
  Reddit: "reddit.com",
  Dropbox: "dropbox.com",
  Zoom: "zoom.us",
  Slack: "slack.com",
  Atlassian: "atlassian.com",
  Cisco: "cisco.com",
  VMware: "vmware.com",
  Qualcomm: "qualcomm.com",
  AMD: "amd.com",
  Tesla: "tesla.com",
  Ford: "ford.com",
  GM: "gm.com",
  Boeing: "boeing.com",
  JPMorgan: "jpmorganchase.com",
  "JPMorgan Chase": "jpmorganchase.com",
  Goldman: "goldmansachs.com",
  "Goldman Sachs": "goldmansachs.com",
  Morgan: "morganstanley.com",
  Capital: "capitalone.com",
  "Capital One": "capitalone.com",
  Visa: "visa.com",
  Mastercard: "mastercard.com",
  PayPal: "paypal.com",
  Square: "squareup.com",
  Block: "block.xyz",
};

const COMPANY_COLORS: Record<string, string> = {
  Amazon: "from-orange-500 to-orange-600",
  Microsoft: "from-blue-500 to-blue-600",
  Google: "from-emerald-500 to-emerald-600",
  NVIDIA: "from-lime-500 to-lime-600",
  Anthropic: "from-amber-600 to-orange-700",
  Workday: "from-sky-500 to-sky-600",
  Salesforce: "from-sky-400 to-blue-500",
  Meta: "from-indigo-500 to-indigo-600",
};

function resolveDomain(company: string): string {
  if (COMPANY_DOMAINS[company]) return COMPANY_DOMAINS[company];

  const normalized = company.trim();
  for (const [key, domain] of Object.entries(COMPANY_DOMAINS)) {
    if (
      normalized.toLowerCase().includes(key.toLowerCase()) ||
      key.toLowerCase().includes(normalized.toLowerCase())
    ) {
      return domain;
    }
  }

  const slug = normalized
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)[0];

  return slug ? `${slug}.com` : "example.com";
}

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

type LogoSource = "clearbit" | "google" | "fallback";

export function CompanyLogo({ company, size = "md", className }: CompanyLogoProps) {
  const [source, setSource] = useState<LogoSource>("clearbit");

  const initials = company
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const gradient =
    COMPANY_COLORS[company] ??
    Object.entries(COMPANY_COLORS).find(([k]) =>
      company.toLowerCase().includes(k.toLowerCase())
    )?.[1] ??
    "from-violet-500 to-violet-700";

  const domain = resolveDomain(company);
  const logoUrl =
    source === "clearbit"
      ? `https://logo.clearbit.com/${domain}`
      : source === "google"
        ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
        : null;

  const handleError = () => {
    if (source === "clearbit") setSource("google");
    else if (source === "google") setSource("fallback");
  };

  if (logoUrl) {
    return (
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-white/10",
          sizeMap[size],
          className
        )}
      >
        <Image
          src={logoUrl}
          alt={company}
          fill
          className="object-contain p-1"
          onError={handleError}
          unoptimized
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br font-semibold text-white ring-1 ring-white/10",
        gradient,
        sizeMap[size],
        className
      )}
    >
      {initials}
    </div>
  );
}
