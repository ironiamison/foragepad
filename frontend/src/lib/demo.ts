export type DemoLaunch = {
  token: string;
  symbol: string;
  name: string;
  creator: string;
  profile: string;
  mcap: number;
  vol: number;
  txs: number;
  holders: number;
  progress: number;
  buyRatio: number;
  age: string;
  hue: number;
  graduated?: boolean;
};

export const DEMO_LAUNCHES: DemoLaunch[] = [
  {
    token: "demo-furnace",
    symbol: "FURNACE",
    name: "The Furnace",
    creator: "0x5B39a1b2c3d4e5f678901234567890123456b7f6",
    profile: "Memecoin",
    mcap: 4.82,
    vol: 1.24,
    txs: 847,
    holders: 312,
    progress: 68,
    buyRatio: 62,
    age: "2h",
    hue: 24,
  },
  {
    token: "demo-fire",
    symbol: "FIRE",
    name: "Feed The Fire",
    creator: "0xAbCd1234567890abcdef1234567890abcdef12",
    profile: "Growth",
    mcap: 2.15,
    vol: 0.89,
    txs: 412,
    holders: 189,
    progress: 34,
    buyRatio: 58,
    age: "5h",
    hue: 12,
  },
  {
    token: "demo-rh",
    symbol: "RHINO",
    name: "Robinhood Chain",
    creator: "0x1234567890abcdef1234567890abcdef12345678",
    profile: "Memecoin",
    mcap: 8.91,
    vol: 3.42,
    txs: 1204,
    holders: 541,
    progress: 91,
    buyRatio: 71,
    age: "1d",
    hue: 200,
  },
  {
    token: "demo-heat",
    symbol: "HEAT",
    name: "Maximum Heat",
    creator: "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef",
    profile: "Bluechip",
    mcap: 12.4,
    vol: 5.1,
    txs: 2891,
    holders: 892,
    progress: 45,
    buyRatio: 54,
    age: "3d",
    hue: 340,
  },
  {
    token: "demo-ash",
    symbol: "ASH",
    name: "From The Ashes",
    creator: "0xcafebabecafebabecafebabecafebabecafebabe",
    profile: "Custom",
    mcap: 0.94,
    vol: 0.31,
    txs: 156,
    holders: 67,
    progress: 12,
    buyRatio: 48,
    age: "12m",
    hue: 280,
  },
  {
    token: "demo-base",
    symbol: "BASED",
    name: "Based Currency",
    creator: "0x1111111111111111111111111111111111111111",
    profile: "Bluechip",
    mcap: 24.8,
    vol: 8.2,
    txs: 4102,
    holders: 1240,
    progress: 100,
    buyRatio: 55,
    age: "5d",
    hue: 210,
    graduated: true,
  },
  {
    token: "demo-moo",
    symbol: "MOODENG",
    name: "Moo Deng",
    creator: "0x2222222222222222222222222222222222222222",
    profile: "Memecoin",
    mcap: 18.3,
    vol: 6.7,
    txs: 3201,
    holders: 980,
    progress: 100,
    buyRatio: 63,
    age: "1w",
    hue: 160,
    graduated: true,
  },
  {
    token: "demo-dora",
    symbol: "DORA",
    name: "Doraemon",
    creator: "0x3333333333333333333333333333333333333333",
    profile: "Memecoin",
    mcap: 31.2,
    vol: 11.4,
    txs: 5890,
    holders: 2104,
    progress: 100,
    buyRatio: 59,
    age: "2w",
    hue: 45,
    graduated: true,
  },
  {
    token: "demo-bamboo",
    symbol: "BAMBOO",
    name: "Bamboo Tallies",
    creator: "0x4444444444444444444444444444444444444444",
    profile: "Growth",
    mcap: 6.4,
    vol: 2.1,
    txs: 891,
    holders: 334,
    progress: 78,
    buyRatio: 66,
    age: "8h",
    hue: 130,
  },
];

export function bucketLaunch(launch: DemoLaunch): "new" | "almost" | "graduated" {
  if (launch.graduated || launch.progress >= 100) return "graduated";
  if (launch.progress >= 65) return "almost";
  return "new";
}

/** Featured row on home — matches mockup tickers */
export const FEATURED_DEMO: DemoLaunch[] = [
  {
    token: "demo-fur",
    symbol: "FUR",
    name: "Furnace Bear",
    creator: "0x5B39a1b2c3d4e5f678901234567890123456b7f6",
    profile: "Memecoin",
    mcap: 4.82,
    vol: 1.24,
    txs: 847,
    holders: 312,
    progress: 68,
    buyRatio: 62,
    age: "2h",
    hue: 24,
  },
  {
    token: "demo-fir",
    symbol: "FIR",
    name: "Fire Knight",
    creator: "0xAbCd1234567890abcdef1234567890abcdef12",
    profile: "Growth",
    mcap: 2.15,
    vol: 0.89,
    txs: 412,
    holders: 189,
    progress: 34,
    buyRatio: 58,
    age: "5h",
    hue: 12,
  },
  {
    token: "demo-rhi",
    symbol: "RHI",
    name: "Robinhood Rhino",
    creator: "0x1234567890abcdef1234567890abcdef12345678",
    profile: "Memecoin",
    mcap: 8.91,
    vol: 3.42,
    txs: 1204,
    holders: 541,
    progress: 91,
    buyRatio: 71,
    age: "1d",
    hue: 32,
  },
  {
    token: "demo-heat",
    symbol: "HEAT",
    name: "Maximum Heat",
    creator: "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef",
    profile: "Bluechip",
    mcap: 12.4,
    vol: 5.1,
    txs: 2891,
    holders: 892,
    progress: 45,
    buyRatio: 54,
    age: "3d",
    hue: 8,
  },
  {
    token: "demo-ash",
    symbol: "ASH",
    name: "From The Ashes",
    creator: "0xcafebabecafebabecafebabecafebabecafebabe",
    profile: "Custom",
    mcap: 0.94,
    vol: 0.31,
    txs: 156,
    holders: 67,
    progress: 12,
    buyRatio: 48,
    age: "12m",
    hue: 280,
  },
];

export type ForgeEvent = {
  id: string;
  kind: "launch" | "buy" | "sell" | "graduate" | "burn" | "wallet";
  title: string;
  detail: string;
  ago: string;
};

export const DEMO_FORGE_EVENTS: ForgeEvent[] = [
  { id: "1", kind: "launch", title: "New Launch", detail: "$SOLR", ago: "3s ago" },
  { id: "2", kind: "buy", title: "New Buy", detail: "$FIRE · $1,233", ago: "7s ago" },
  { id: "3", kind: "graduate", title: "Token Graduated", detail: "$HEAT", ago: "22s ago" },
  { id: "4", kind: "burn", title: "FURNACE Burn", detail: "43,222 $FURNACE", ago: "1m ago" },
  { id: "5", kind: "wallet", title: "Wallet Connected", detail: "0x98…7a21", ago: "1m ago" },
];

export type PulseDemoToken = {
  token: string;
  symbol: string;
  name: string;
  creator: string;
  mcapUsd: number;
  mcapEth: number;
  progress: number;
  age: string;
  eta?: string;
  hue: number;
  bucket: "new" | "almost" | "graduated";
};

export const PULSE_DEMO: PulseDemoToken[] = [
  { token: "p-volc", symbol: "VOLC", name: "Volcano Labs", creator: "0x7aKX9aF2c3d4e5f6789012345678901234567890", mcapUsd: 18.4, mcapEth: 381.2, progress: 12, age: "2m ago", hue: 16, bucket: "new" },
  { token: "p-lava", symbol: "LAVA", name: "Lava Flow", creator: "0x3mNP8bK1c2d3e4f5678901234567890abcdef1234", mcapUsd: 9.2, mcapEth: 190.5, progress: 8, age: "5m ago", hue: 8, bucket: "new" },
  { token: "p-spark", symbol: "SPARK", name: "Spark Token", creator: "0x9qRS2cD3e4f5a6789012345678901234567890ab", mcapUsd: 42.1, mcapEth: 872.0, progress: 22, age: "8m ago", hue: 42, bucket: "new" },
  { token: "p-cruc", symbol: "CRUC", name: "Crucible", creator: "0x2wTU4dE5f6a789012345678901234567890abcd", mcapUsd: 6.8, mcapEth: 140.9, progress: 5, age: "12m ago", hue: 280, bucket: "new" },
  { token: "p-flare", symbol: "FLARE", name: "Solar Flare", creator: "0x5yUV6eF7a8b9012345678901234567890abcdef", mcapUsd: 31.5, mcapEth: 653.1, progress: 18, age: "18m ago", hue: 24, bucket: "new" },
  { token: "p-inferno", symbol: "INFERNO", name: "Inferno Protocol", creator: "0x8zWX7fG9b0c1234567890123456789012345678", mcapUsd: 14.7, mcapEth: 304.8, progress: 11, age: "24m ago", hue: 4, bucket: "new" },
  { token: "p-ramp", symbol: "RAMP", name: "Rampage", creator: "0x1aBC2dE3f4567890123456789012345678901234", mcapUsd: 482, mcapEth: 12.1, progress: 85, age: "3h ago", eta: "12m", hue: 20, bucket: "almost" },
  { token: "p-roll", symbol: "ROLL", name: "Rolling Heat", creator: "0x4bCD5eF6a789012345678901234567890abcdef12", mcapUsd: 891, mcapEth: 22.4, progress: 91, age: "5h ago", eta: "6m", hue: 32, bucket: "almost" },
  { token: "p-heat", symbol: "HEAT", name: "Maximum Heat", creator: "0x7cDE8fG9b0123456789012345678901234567890", mcapUsd: 624, mcapEth: 15.7, progress: 78, age: "8h ago", eta: "22m", hue: 12, bucket: "almost" },
  { token: "p-forge", symbol: "FORGE", name: "Forge Protocol", creator: "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef", mcapUsd: 1240, mcapEth: 31.0, progress: 100, age: "2h ago", hue: 18, bucket: "graduated" },
  { token: "p-anvil", symbol: "ANVIL", name: "Anvil Finance", creator: "0xcafebabecafebabecafebabecafebabecafebabe", mcapUsd: 890, mcapEth: 22.3, progress: 100, age: "6h ago", hue: 36, bucket: "graduated" },
  { token: "p-blaze", symbol: "BLAZE", name: "Blaze Network", creator: "0x1111111111111111111111111111111111111111", mcapUsd: 2100, mcapEth: 52.5, progress: 100, age: "1d ago", hue: 6, bucket: "graduated" },
];

export type PulseActivityEvent = {
  id: string;
  kind: "new" | "buy" | "progress" | "graduated" | "burn";
  label: string;
  symbol: string;
  value: string;
  ago: string;
};

export const PULSE_ACTIVITY_DEMO: PulseActivityEvent[] = [
  { id: "a1", kind: "new", label: "New Token", symbol: "$VOLC", value: "", ago: "3s ago" },
  { id: "a2", kind: "buy", label: "Buy", symbol: "$RAMP", value: "$482", ago: "7s ago" },
  { id: "a3", kind: "progress", label: "Progress", symbol: "$ROLL", value: "91%", ago: "12s ago" },
  { id: "a4", kind: "graduated", label: "Graduated", symbol: "$FORGE", value: "", ago: "28s ago" },
  { id: "a5", kind: "burn", label: "Burn", symbol: "$FURNACE", value: "12.4K", ago: "45s ago" },
  { id: "a6", kind: "new", label: "New Token", symbol: "$LAVA", value: "", ago: "1m ago" },
  { id: "a7", kind: "buy", label: "Buy", symbol: "$HEAT", value: "$1.2K", ago: "1m ago" },
];

export { demoGradient } from "@/lib/tokenArt";
