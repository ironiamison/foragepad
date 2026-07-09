"use client";

import { useMemo } from "react";
import { useLaunches } from "@/hooks/useLaunches";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { useEthUsd } from "@/hooks/useEthUsd";
import { VERIFIED_CAUSES } from "@/lib/verifiedCauses";
import {
  attachStats,
  buildCauseStatsMap,
  FEATURED_CAUSE_IDS,
} from "@/lib/impactCauseStats";
import { ImpactFeaturedCauseCard } from "@/components/impact/ImpactCauseCard";

export function ImpactFeaturedCauses() {
  const { launches } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);
  const ethUsd = useEthUsd();

  const featured = useMemo(() => {
    const statsMap = buildCauseStatsMap(launches, charityTokens, ethUsd);
    const withStats = attachStats(VERIFIED_CAUSES, statsMap);
    return FEATURED_CAUSE_IDS.map((id) => withStats.find((c) => c.id === id)).filter(Boolean);
  }, [launches, charityTokens, ethUsd]);

  return (
    <section className="impact-section impact-featured-causes impact-reveal" aria-label="Featured causes">
      <div className="impact-section-head">
        <p className="impact-kicker">Featured causes</p>
        <h2 className="impact-heading">Start with a verified organization</h2>
      </div>

      <div className="impact-featured-causes-grid">
        {featured.map((cause) => (
          <ImpactFeaturedCauseCard key={cause!.id} cause={cause!} />
        ))}
      </div>
    </section>
  );
}
