export type FeeShareProvider = "twitter" | "github" | "wallet";

export type FeeShareRecipient = {
  id: string;
  provider: FeeShareProvider;
  username: string;
  bps: number;
  wallet?: string;
  verified?: boolean;
  /** True when `wallet` is a platform-managed wallet derived from a social handle. */
  managed?: boolean;
};

export const FEE_SHARE_PROVIDER_LABELS: Record<FeeShareProvider, string> = {
  twitter: "X / Twitter",
  github: "GitHub",
  wallet: "Wallet",
};

export function newFeeShareRecipient(): FeeShareRecipient {
  return {
    id: crypto.randomUUID(),
    provider: "twitter",
    username: "",
    bps: 1000,
  };
}

export function feeShareTotalBps(recipients: FeeShareRecipient[]): number {
  return recipients.reduce((sum, r) => sum + (Number.isFinite(r.bps) ? r.bps : 0), 0);
}

export function creatorFeeShareBps(recipients: FeeShareRecipient[]): number {
  return Math.max(0, 10_000 - feeShareTotalBps(recipients));
}

export function isEthAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

export function normalizeUsername(provider: FeeShareProvider, raw: string): string {
  const trimmed = raw.trim();
  if (provider === "wallet") return trimmed;
  return trimmed.replace(/^@/, "");
}
