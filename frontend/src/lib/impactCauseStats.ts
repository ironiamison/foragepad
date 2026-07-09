import type { LaunchWithMcap } from "@/hooks/useLaunches";
import { charityDisplayName } from "@/lib/charity";
import { ipfsToHttp, parseMetadataUri } from "@/lib/metadata";
import { launchMcapUsd } from "@/lib/market";
import { VERIFIED_CAUSES, type VerifiedCause } from "@/lib/verifiedCauses";

export type CauseCategoryFilter =
  | "all"
  | "children"
  | "medical"
  | "animals"
  | "open-source"
  | "education"
  | "human-rights"
  | "environment"
  | "disaster-relief"
  | "public-goods";

export const CAUSE_CATEGORY_FILTERS: { id: CauseCategoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "children", label: "Children" },
  { id: "medical", label: "Medical" },
  { id: "animals", label: "Animals" },
  { id: "open-source", label: "Open Source" },
  { id: "education", label: "Education" },
  { id: "human-rights", label: "Human Rights" },
  { id: "environment", label: "Environment" },
  { id: "disaster-relief", label: "Disaster Relief" },
  { id: "public-goods", label: "Public Goods" },
];

export type CauseSort = "trending" | "newest" | "most-raised" | "most-campaigns" | "a-z";

export const CAUSE_SORT_OPTIONS: { id: CauseSort; label: string }[] = [
  { id: "trending", label: "Trending" },
  { id: "newest", label: "Newest" },
  { id: "most-raised", label: "Most Raised" },
  { id: "most-campaigns", label: "Most Campaigns" },
  { id: "a-z", label: "A–Z" },
];

export type CauseImpactStats = {
  campaignCount: number;
  /** null when no routed funds tracked yet */
  totalRaisedUsd: number | null;
  recentDonation: { amount: string; ago: string; txUrl: string } | null;
  lastUpdated: string | null;
};

export type CauseWithStats = VerifiedCause & { stats: CauseImpactStats };

const EMPTY_STATS: CauseImpactStats = {
  campaignCount: 0,
  totalRaisedUsd: null,
  recentDonation: null,
  lastUpdated: null,
};

/** Featured cause ids shown in the hero spotlight row */
export const FEATURED_CAUSE_IDS = ["st-jude", "eff", "gitcoin", "feeding-america"] as const;

export function matchCauseId(charityName: string): string | undefined {
  const n = charityName.toLowerCase().trim();
  if (!n) return undefined;

  const exact = VERIFIED_CAUSES.find((c) => c.name.toLowerCase() === n);
  if (exact) return exact.id;

  const byId = VERIFIED_CAUSES.find((c) => n.includes(c.id.replace(/-/g, " ")));
  if (byId) return byId.id;

  return VERIFIED_CAUSES.find((c) => {
    const cn = c.name.toLowerCase();
    return cn.includes(n) || n.includes(cn.split(" ")[0]!);
  })?.id;
}

export function walletStatusLabel(cause: VerifiedCause): string {
  if (cause.walletType === "static" && cause.wallet) {
    return "Official wallet on file";
  }
  return "Verified via official site";
}

export function formatRaised(usd: number | null): string {
  if (usd === null || usd <= 0) return "—";
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(1)}M`;
  if (usd >= 1_000) return `$${(usd / 1_000).toFixed(1)}K`;
  return `$${usd.toFixed(0)}`;
}

export function formatCampaignCount(count: number): string {
  if (count === 0) return "No campaigns yet";
  if (count === 1) return "1 campaign";
  return `${count} campaigns`;
}

export function recentDonationLabel(stats: CauseImpactStats): string {
  if (stats.recentDonation) {
    return `${stats.recentDonation.amount} · ${stats.recentDonation.ago}`;
  }
  if (stats.campaignCount === 0) return "Be the first to support";
  return "Awaiting first routed fee";
}

function metaForLaunch(launch: LaunchWithMcap) {
  return parseMetadataUri(launch.metadataUri);
}

export function buildCauseStatsMap(
  launches: LaunchWithMcap[],
  charityTokens: Set<string>,
  ethUsd: number,
): Map<string, CauseImpactStats> {
  const map = new Map<string, CauseImpactStats>();
  for (const cause of VERIFIED_CAUSES) {
    map.set(cause.id, { ...EMPTY_STATS });
  }

  for (const launch of launches) {
    if (!charityTokens.has(launch.token.toLowerCase())) continue;
    const meta = metaForLaunch(launch);
    const causeName = charityDisplayName(meta, launch.name);
    const causeId = matchCauseId(causeName);
    if (!causeId) continue;

    const prev = map.get(causeId) ?? { ...EMPTY_STATS };
    const mcap = launchMcapUsd(launch, ethUsd);
    const raised = (prev.totalRaisedUsd ?? 0) + (mcap > 0 ? mcap : 0);

    map.set(causeId, {
      campaignCount: prev.campaignCount + 1,
      totalRaisedUsd: raised > 0 ? raised : null,
      recentDonation: prev.recentDonation,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
  }

  return map;
}

export function attachStats(causes: VerifiedCause[], statsMap: Map<string, CauseImpactStats>): CauseWithStats[] {
  return causes.map((cause) => ({
    ...cause,
    stats: statsMap.get(cause.id) ?? { ...EMPTY_STATS },
  }));
}

export function filterCauses(
  causes: CauseWithStats[],
  query: string,
  category: CauseCategoryFilter,
): CauseWithStats[] {
  const q = query.trim().toLowerCase();
  return causes.filter((c) => {
    const catOk = category === "all" || c.categoryGroup === category;
    if (!catOk) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });
}

export function sortCauses(causes: CauseWithStats[], sort: CauseSort): CauseWithStats[] {
  const list = [...causes];
  switch (sort) {
    case "a-z":
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case "most-campaigns":
      return list.sort((a, b) => b.stats.campaignCount - a.stats.campaignCount);
    case "most-raised":
      return list.sort(
        (a, b) => (b.stats.totalRaisedUsd ?? 0) - (a.stats.totalRaisedUsd ?? 0),
      );
    case "newest":
      return list.sort((a, b) => {
        const ai = VERIFIED_CAUSES.findIndex((c) => c.id === a.id);
        const bi = VERIFIED_CAUSES.findIndex((c) => c.id === b.id);
        return bi - ai;
      });
    case "trending":
    default:
      return list.sort((a, b) => {
        const featured = FEATURED_CAUSE_IDS.indexOf(a.id as (typeof FEATURED_CAUSE_IDS)[number]);
        const featuredB = FEATURED_CAUSE_IDS.indexOf(b.id as (typeof FEATURED_CAUSE_IDS)[number]);
        if (featured >= 0 && featuredB < 0) return -1;
        if (featuredB >= 0 && featured < 0) return 1;
        return b.stats.campaignCount - a.stats.campaignCount;
      });
  }
}
