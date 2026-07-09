import type { TokenMetadata } from "@/lib/metadata";
import { CHARITY_LAUNCH_PURPOSE, parseMetadataUri } from "@/lib/metadata";

export { CHARITY_LAUNCH_PURPOSE };

export type CharityMeta = {
  charityName?: string;
  charityUrl?: string;
  launchPurpose?: string;
  feeRecipient?: string;
};

export function isCharityLaunch(meta: CharityMeta | TokenMetadata | null | undefined): boolean {
  if (!meta) return false;
  return meta.launchPurpose === CHARITY_LAUNCH_PURPOSE || Boolean(meta.charityName?.trim());
}

export function charityFromMetadataUri(uri: string): CharityMeta | null {
  if (!uri) return null;
  const parsed = parseMetadataUri(uri);
  if (!parsed || !isCharityLaunch(parsed)) return null;
  return parsed;
}

export function charityDisplayName(meta: CharityMeta | null | undefined, fallback = "Charity"): string {
  return meta?.charityName?.trim() || fallback;
}
