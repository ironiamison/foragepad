"use client";

import { useMemo } from "react";
import { useLaunches } from "@/hooks/useLaunches";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { VERIFIED_CAUSES, STATIC_WALLET_CAUSES } from "@/lib/verifiedCauses";

export function ImpactStatsBar() {
  const { launches, isLoading } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);

  const activeCampaigns = useMemo(
    () => launches.filter((l) => charityTokens.has(l.token.toLowerCase())).length,
    [launches, charityTokens],
  );

  const stats = [
    { label: "Total donated", value: isLoading ? "—" : "$0", hint: "Fees routed on-chain" },
    { label: "Active campaigns", value: isLoading ? "—" : String(activeCampaigns), hint: "Live on Foragepad" },
    { label: "Verified causes", value: `${STATIC_WALLET_CAUSES.length}`, hint: `${VERIFIED_CAUSES.length} with official crypto pages` },
    { label: "On-chain donations", value: "100%", hint: "No custodial middlemen" },
  ];

  return (
    <div className="impact-stats">
      {stats.map((s) => (
        <div key={s.label} className="impact-stat-pill">
          <span className="impact-stat-value">{s.value}</span>
          <span className="impact-stat-label">{s.label}</span>
          <span className="impact-stat-hint">{s.hint}</span>
        </div>
      ))}
    </div>
  );
}
