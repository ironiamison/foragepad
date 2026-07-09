import type { LaunchWithMcap } from "@/hooks/useLaunches";
import type { DemoLaunch } from "@/lib/demo";

/**
 * ETH/USD used for all display conversions. Robinhood Chain's native token is
 * bridged ETH, so the mainnet ETH price is the correct reference. The value is
 * refreshed at runtime from /api/eth-price (see refreshEthUsd); this constant is
 * only the fallback used before the first fetch resolves or if it fails.
 */
export const ETH_USD_FALLBACK = 1700;

let liveEthUsd = ETH_USD_FALLBACK;
const ethUsdListeners = new Set<() => void>();

export function getEthUsd(): number {
  return liveEthUsd;
}

export function setEthUsd(usd: number): void {
  if (!Number.isFinite(usd) || usd <= 0 || usd === liveEthUsd) return;
  liveEthUsd = usd;
  ethUsdListeners.forEach((cb) => cb());
}

/** Subscribe/snapshot helpers for useSyncExternalStore (see useEthUsd hook). */
export function subscribeEthUsd(cb: () => void): () => void {
  ethUsdListeners.add(cb);
  return () => ethUsdListeners.delete(cb);
}
export function getEthUsdSnapshot(): number {
  return liveEthUsd;
}

/** Fetch the latest ETH/USD and update the shared value. Safe to call anywhere. */
export async function refreshEthUsd(): Promise<number> {
  try {
    const res = await fetch("/api/eth-price", { cache: "no-store" });
    if (!res.ok) throw new Error(`eth-price ${res.status}`);
    const json = await res.json();
    const usd = Number(json?.usd);
    if (Number.isFinite(usd) && usd > 0) setEthUsd(usd);
    return getEthUsd();
  } catch {
    return getEthUsd();
  }
}

/** Convert ETH → USD. Pass an explicit price (e.g. from useEthUsd) for reactive UI. */
export function ethToUsd(eth: number, price: number = liveEthUsd): number {
  return eth * price;
}

/** Convert USD → ETH for trade inputs. */
export function usdToEth(usd: number, price: number = liveEthUsd): number {
  if (!Number.isFinite(usd) || usd <= 0 || !Number.isFinite(price) || price <= 0) return 0;
  return usd / price;
}

export function formatUsd(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  if (n < 1) return `$${n.toFixed(2)}`;
  return `$${n.toFixed(1)}`;
}

/** Per-token USD market cap: real DexScreener value when live, else on-chain estimate. */
export function launchMcapUsd(l: LaunchWithMcap, price: number = liveEthUsd): number {
  if (l.dex && l.dex.marketCapUsd > 0) return l.dex.marketCapUsd;
  return ethToUsd(l.mcapEth, price);
}

/** Per-token USD liquidity: DexScreener pool liquidity when live, else on-chain reserve. */
export function launchLiquidityUsd(l: LaunchWithMcap, price: number = liveEthUsd): number {
  if (l.dex && l.dex.liquidityUsd > 0) return l.dex.liquidityUsd;
  return ethToUsd(l.reserveEth, price);
}

export function platformAggregates(launches: LaunchWithMcap[], price: number = liveEthUsd) {
  const highestMcapUsd = launches.reduce((max, l) => Math.max(max, launchMcapUsd(l, price)), 0);
  // Real traded volume comes only from DEX-listed tokens; curve-phase tokens have none.
  const volume24hUsd = launches.reduce((sum, l) => sum + (l.dex?.volume24hUsd ?? 0), 0);
  const liquidityUsd = launches.reduce((sum, l) => sum + launchLiquidityUsd(l, price), 0);
  const txns24h = launches.reduce((sum, l) => sum + (l.dex?.txns24h ?? 0), 0);
  // "Graduated" = curve tokens that migrated to Uniswap. Instant pools launch
  // straight onto the DEX, so track them separately as DEX-live.
  const graduated = launches.filter((l) => !l.isInstant && (l.graduated || l.progressPct >= 100)).length;
  const dexLive = launches.filter((l) => l.isInstant || l.graduated || l.progressPct >= 100).length;
  const creators = new Set(launches.map((l) => l.creator.toLowerCase())).size;

  return {
    highestMcapUsd,
    volume24hUsd,
    liquidityUsd,
    txns24h,
    graduated,
    dexLive,
    holdersEstimate: creators,
  };
}

export function demoAggregates(demos: DemoLaunch[]) {
  const highestMcapUsd = demos.reduce((max, d) => Math.max(max, d.mcap * 1000), 0);
  const volumeUsd = demos.reduce((sum, d) => sum + d.vol * 1000, 0);
  const holders = demos.reduce((sum, d) => sum + d.holders, 0);
  return { highestMcapUsd, volumeUsd, holders };
}
