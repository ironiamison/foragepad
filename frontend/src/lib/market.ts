import type { LaunchWithMcap } from "@/hooks/useLaunches";
import type { DemoLaunch } from "@/lib/demo";

/** Rough USD estimate for display — replace with oracle when available */
export const ETH_USD_ESTIMATE = 48;

export function ethToUsd(eth: number): number {
  return eth * ETH_USD_ESTIMATE;
}

export function formatUsd(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  if (n < 1) return `$${n.toFixed(2)}`;
  return `$${n.toFixed(1)}`;
}

export function platformAggregates(launches: LaunchWithMcap[]) {
  const highestMcapEth = launches.reduce((max, l) => Math.max(max, l.mcapEth), 0);
  const volumeEth = launches.reduce((sum, l) => sum + l.reserveEth, 0);
  const graduated = launches.filter((l) => l.graduated || l.progressPct >= 100).length;
  const creators = new Set(launches.map((l) => l.creator.toLowerCase())).size;

  return {
    highestMcapEth,
    highestMcapUsd: ethToUsd(highestMcapEth),
    volumeEth,
    volumeUsd: ethToUsd(volumeEth),
    graduated,
    holdersEstimate: creators,
  };
}

export function demoAggregates(demos: DemoLaunch[]) {
  const highestMcapUsd = demos.reduce((max, d) => Math.max(max, d.mcap * 1000), 0);
  const volumeUsd = demos.reduce((sum, d) => sum + d.vol * 1000, 0);
  const holders = demos.reduce((sum, d) => sum + d.holders, 0);
  return { highestMcapUsd, volumeUsd, holders };
}
