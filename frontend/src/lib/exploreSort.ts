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

export function sortLaunches(list: LaunchWithMcap[], sort: ExploreSortMode): LaunchWithMcap[] {
  const items = [...list];

  if (sort === "graduated") {
    return items
      .filter((l) => l.graduated || l.progressPct >= 100)
      .sort((a, b) => b.mcapEth - a.mcapEth);
  }

  switch (sort) {
    case "oldest":
      return items.sort((a, b) => Number(a.createdAt - b.createdAt));
    case "mcap":
      return items.sort((a, b) => b.mcapEth - a.mcapEth);
    case "volume":
      return items.sort((a, b) => b.reserveEth - a.reserveEth);
    case "trending":
      return items.sort(
        (a, b) =>
          b.reserveEth * (1 + b.progressPct / 100) - a.reserveEth * (1 + a.progressPct / 100),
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
