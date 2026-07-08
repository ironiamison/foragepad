export type TokenMetadata = {
  name?: string;
  description?: string;
  image?: string;
  banner?: string;
  twitter?: string;
  telegram?: string;
  discord?: string;
  github?: string;
  gitbook?: string;
  website?: string;
  feeRecipient?: string;
  feeShare?: Array<{
    provider: string;
    username: string;
    bps: number;
    wallet?: string;
  }>;
};

export function parseMetadataUri(uri: string): TokenMetadata | null {
  if (!uri) return null;

  try {
    if (uri.startsWith("data:application/json,")) {
      const json = uri.slice("data:application/json,".length);
      return JSON.parse(decodeURIComponent(json)) as TokenMetadata;
    }
    if (uri.startsWith("ipfs://")) {
      return { image: ipfsToHttp(uri) };
    }
    if (uri.startsWith("{")) {
      return JSON.parse(uri) as TokenMetadata;
    }
  } catch {
    return null;
  }
  return null;
}

export function ipfsToHttp(uri: string): string {
  if (uri.startsWith("ipfs://")) {
    return `https://gateway.pinata.cloud/ipfs/${uri.slice(7)}`;
  }
  return uri;
}

import type { FeeShareRecipient } from "@/lib/feeShare";
import { creatorFeeShareBps, feeShareTotalBps, normalizeUsername } from "@/lib/feeShare";

export function buildMetadataJson(form: {
  name: string;
  description: string;
  imageUrl: string;
  bannerUrl: string;
  twitter: string;
  telegram: string;
  discord: string;
  github: string;
  gitbook: string;
  website: string;
  feeAddress?: string;
  feeShare?: FeeShareRecipient[];
}): Record<string, unknown> {
  const meta: Record<string, unknown> = {
    name: form.name,
    description: form.description,
  };
  if (form.imageUrl) meta.image = form.imageUrl;
  if (form.bannerUrl) meta.banner = form.bannerUrl;
  if (form.twitter) meta.twitter = form.twitter;
  if (form.telegram) meta.telegram = form.telegram;
  if (form.discord) meta.discord = form.discord;
  if (form.github) meta.github = form.github;
  if (form.gitbook) meta.gitbook = form.gitbook;
  if (form.website) meta.website = form.website;
  if (form.feeAddress) meta.feeRecipient = form.feeAddress.trim();

  const recipients = form.feeShare?.filter((r) => r.username.trim() && r.bps > 0) ?? [];
  if (recipients.length > 0 && feeShareTotalBps(recipients) <= 10_000) {
    const creatorBps = creatorFeeShareBps(recipients);
    meta.feeShare = [
      ...recipients.map((r) => ({
        provider: r.provider,
        username: normalizeUsername(r.provider, r.username),
        bps: r.bps,
        ...(r.wallet ? { wallet: r.wallet } : {}),
      })),
      ...(creatorBps > 0 ? [{ provider: "creator", username: "launcher", bps: creatorBps }] : []),
    ];
  }

  return meta;
}
