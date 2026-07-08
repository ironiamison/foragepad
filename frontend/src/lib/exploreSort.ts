import type { LaunchWithMcap } from "@/hooks/useLaunches";
import type { DemoLaunch } from "@/lib/demo";

export type ExploreSortMode =
  | "newest"
  | "oldest"
  | "trending"
  | "mcap"
  | "volume"
  | "graduated";

export const EXPLORE_SORT_OPTIONS: { id: ExploreSortMode; label: string }[] = [
  { id: "trending", label: "Trending" },
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "mcap", label: "Highest MCap" },
  { id: "volume", label: "Volume" },
  { id: "graduated", label: "Graduated" },
];

// Prefer real DexScreener USD figures when the token trades on a DEX; otherwise
// fall back to on-chain market cap / reserve so curve-phase tokens still sort.
const mcapKey = (l: LaunchWithMcap) => (l.dex && l.dex.marketCapUsd > 0 ? l.dex.marketCapUsd : l.mcapEth);
const volKey = (l: LaunchWithMcap) => (l.dex ? l.dex.volume24hUsd : l.reserveEth);

export function sortLaunches(list: LaunchWithMcap[], sort: ExploreSortMode): LaunchWithMcap[] {
  const items = [...list];

  if (sort === "graduated") {
    return items
      .filter((l) => l.isInstant || l.graduated || l.progressPct >= 100)
      .sort((a, b) => mcapKey(b) - mcapKey(a));
  }

  switch (sort) {
    case "oldest":
      return items.sort((a, b) => Number(a.createdAt - b.createdAt));
    case "mcap":
      return items.sort((a, b) => mcapKey(b) - mcapKey(a));
    case "volume":
      return items.sort((a, b) => volKey(b) - volKey(a));
    case "trending":
      return items.sort(
        (a, b) =>
          volKey(b) * (1 + b.progressPct / 100) - volKey(a) * (1 + a.progressPct / 100),
      );
    case "newest":
    default:
      return items.sort((a, b) => b.launchId - a.launchId);
  }
}

export function sortDemoLaunches(list: DemoLaunch[], sort: ExploreSortMode): DemoLaunch[] {
  const items = [...list];

  if (sort === "graduated") {
    return items
      .filter((l) => l.graduated || l.progress >= 100)
      .sort((a, b) => b.mcap - a.mcap);
  }

  switch (sort) {
    case "oldest":
      return items.reverse();
    case "mcap":
      return items.sort((a, b) => b.mcap - a.mcap);
    case "volume":
      return items.sort((a, b) => b.vol - a.vol);
    case "trending":
      return items.sort((a, b) => b.vol * (1 + b.progress / 100) - a.vol * (1 + a.progress / 100));
    case "newest":
    default:
      return items;
  }
}
