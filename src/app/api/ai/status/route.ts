import { NextResponse } from "next/server";
import { getActiveAiProvider, getAiProviderLabel } from "@/lib/ai-provider";

export async function GET() {
  const provider = getActiveAiProvider();
  return NextResponse.json({
    configured: Boolean(provider),
    provider,
    label: getAiProviderLabel(),
  });
}
