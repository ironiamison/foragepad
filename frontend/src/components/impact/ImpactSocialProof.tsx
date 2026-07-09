"use client";

import { useMemo } from "react";
import { useLaunches } from "@/hooks/useLaunches";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { VERIFIED_CAUSES } from "@/lib/verifiedCauses";

export function ImpactSocialProof() {
  const { launches, isLoading } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);

  const campaigns = useMemo(
    () => launches.filter((l) => charityTokens.has(l.token.toLowerCase())).length,
    [launches, charityTokens],
  );

  const stats = [
    {
      label: "Campaigns",
      value: isLoading ? "—" : campaigns === 0 ? "—" : String(campaigns),
      empty: !isLoading && campaigns === 0,
    },
    {
      label: "Funds routed",
      value: "—",
      empty: true,
      hint: "Tracking live",
    },
    {
      label: "Verified causes",
      value: String(VERIFIED_CAUSES.length),
      empty: false,
    },
    {
      label: "Active launches",
      value: isLoading ? "—" : campaigns === 0 ? "—" : String(campaigns),
      empty: !isLoading && campaigns === 0,
    },
    {
      label: "Transactions",
      value: "—",
      empty: true,
      hint: "On-chain",
    },
  ];

  return (
    <section className="impact-social-proof impact-reveal" aria-label="Platform statistics">
      <div className="impact-social-proof-inner">
        {stats.map((s) => (
          <div key={s.label} className={`impact-social-stat${s.empty ? " impact-social-stat-empty" : ""}`}>
            <span className="impact-social-stat-value">{s.value}</span>
            <span className="impact-social-stat-label">{s.label}</span>
            {s.hint && <span className="impact-social-stat-hint">{s.hint}</span>}
          </div>
        ))}
      </div>
    </section>
  );
}
