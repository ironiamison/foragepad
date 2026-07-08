import { CONTRACTS } from "@/lib/chain";

/** Demo/sample data only when contracts are not configured. */
export function isPreviewMode(launchCount = 0): boolean {
  return !CONTRACTS.factory;
}

export function isLive(launchCount: number): boolean {
  return !!CONTRACTS.factory && launchCount > 0;
}

export function isReadyEmpty(launchCount: number): boolean {
  return !!CONTRACTS.factory && launchCount === 0;
}

export function furnaceStatus(launchCount: number): "preview" | "live" | "ready" | "offline" {
  if (!CONTRACTS.factory) return "preview";
  if (launchCount > 0) return "live";
  return "ready";
}
