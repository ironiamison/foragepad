import type { FeeShareRecipient } from "@/lib/feeShare";
import { PLATFORM_FEE_BPS } from "@/lib/chain";

export type FeeDistribution =
  | "Staking"
  | "Creator"
  | "BuybackBurn"
  | "AddLiquidity"
  | "None";

export type TokenProfile = "Memecoin" | "Growth" | "Bluechip" | "Custom";

/** "curve" = bonding curve then graduate; "instant" = launch straight into a Uniswap V3 pool. */
export type LaunchType = "curve" | "instant";

export type TokenSupply = "10K" | "1M" | "10M" | "100M" | "1B" | "10B";

export const SUPPLY_OPTIONS: TokenSupply[] = ["1B", "100M", "10M", "1M", "10K"];

export interface LaunchFormState {
  launchType: LaunchType;
  name: string;
  symbol: string;
  description: string;
  imageUrl: string;
  bannerUrl: string;
  twitter: string;
  telegram: string;
  discord: string;
  github: string;
  gitbook: string;
  website: string;
  feeAddress: string;
  profile: TokenProfile;
  feeDistribution: FeeDistribution;
  bondingCurveFeeBps: number;
  /** Creator's share of the graduated Uniswap pool's swap fees, in bps of 10000 (rest → protocol). */
  postGradFeeBps: number;
  platformFeeBps: number;
  tokenSupply: TokenSupply;
  liquidityRatio: number;
  startingMcap: number;
  graduationMcap: number;
  developerBuyEth: number;
  feeShare: FeeShareRecipient[];
  /** Cap per-wallet buys during the opening window to block snipers. */
  antiSnipe: boolean;
  /** When true, 100% of creator fees route to the charity wallet on-chain. */
  isCharityLaunch: boolean;
  charityName: string;
  charityUrl: string;
}

export const PROFILE_DEFAULTS: Record<
  TokenProfile,
  { graduationMcap: number; startingMcap: number; liquidityRatio: number; tag: string; desc: string }
> = {
  Memecoin: {
    graduationMcap: 69000,
    startingMcap: 4000,
    liquidityRatio: 75,
    tag: "Popular",
    desc: "Lower graduation threshold — faster path to Uniswap.",
  },
  Growth: {
    graduationMcap: 150000,
    startingMcap: 10000,
    liquidityRatio: 80,
    tag: "Balanced",
    desc: "Mid-range graduation target and curve depth.",
  },
  Bluechip: {
    graduationMcap: 500000,
    startingMcap: 50000,
    liquidityRatio: 90,
    tag: "Stable",
    desc: "Higher graduation bar with deeper starting liquidity.",
  },
  Custom: {
    graduationMcap: 69000,
    startingMcap: 4000,
    liquidityRatio: 75,
    tag: "Advanced",
    desc: "Set graduation, starting mcap, and curve ratio yourself.",
  },
};

export const DEFAULT_FORM: LaunchFormState = {
  launchType: "curve",
  name: "",
  symbol: "",
  description: "",
  imageUrl: "",
  bannerUrl: "",
  twitter: "",
  telegram: "",
  discord: "",
  github: "",
  gitbook: "",
  website: "",
  feeAddress: "",
  profile: "Growth",
  feeDistribution: "None",
  bondingCurveFeeBps: 150,
  postGradFeeBps: 5000,
  platformFeeBps: PLATFORM_FEE_BPS,
  tokenSupply: "1B",
  liquidityRatio: 80,
  startingMcap: 10000,
  graduationMcap: 150000,
  developerBuyEth: 0,
  feeShare: [],
  antiSnipe: true,
  isCharityLaunch: false,
  charityName: "",
  charityUrl: "",
};

export function supplyToWei(supply: TokenSupply): bigint {
  const units: Record<TokenSupply, bigint> = {
    "10K": BigInt(10_000),
    "1M": BigInt(1_000_000),
    "10M": BigInt(10_000_000),
    "100M": BigInt(100_000_000),
    "1B": BigInt(1_000_000_000),
    "10B": BigInt(10_000_000_000),
  };
  return units[supply] * BigInt(10 ** 18);
}

export function supplyLabel(supply: TokenSupply): string {
  const labels: Record<TokenSupply, string> = {
    "10K": "10K",
    "1M": "1M",
    "10M": "10M",
    "100M": "100M",
    "1B": "1B",
    "10B": "10B",
  };
  return labels[supply];
}

export function supplyAmount(supply: TokenSupply): number {
  const amounts: Record<TokenSupply, number> = {
    "10K": 10_000,
    "1M": 1_000_000,
    "10M": 10_000_000,
    "100M": 100_000_000,
    "1B": 1_000_000_000,
    "10B": 10_000_000_000,
  };
  return amounts[supply];
}

export function feeDistributionToEnum(f: FeeDistribution): number {
  const map: Record<FeeDistribution, number> = {
    Staking: 0,
    Creator: 1,
    BuybackBurn: 2,
    AddLiquidity: 3,
    None: 4,
  };
  return map[f];
}

export function profileToEnum(p: TokenProfile): number {
  const map: Record<TokenProfile, number> = {
    Memecoin: 0,
    Growth: 1,
    Bluechip: 2,
    Custom: 3,
  };
  return map[p];
}
