"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLaunches } from "@/hooks/useLaunches";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { useEthUsd } from "@/hooks/useEthUsd";
import { VERIFIED_CAUSES } from "@/lib/verifiedCauses";
import { buildCauseStatsMap } from "@/lib/impactCauseStats";

const TRUST_ITEMS = ["On-chain", "Non-custodial", "Transparent", "Verified wallets"] as const;

const HERO_STATS = [
  { value: "100%", label: "Transparent" },
  { value: "None", label: "Middlemen" },
  { value: String(VERIFIED_CAUSES.length), label: "Verified causes" },
  { value: "Public", label: "Receipts" },
] as const;

export function ImpactHero() {
  const { launches, isLoading } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);
  const ethUsd = useEthUsd();

  const activeCampaigns = useMemo(
    () => launches.filter((l) => charityTokens.has(l.token.toLowerCase())).length,
    [launches, charityTokens],
  );

  const statsMap = useMemo(
    () => buildCauseStatsMap(launches, charityTokens, ethUsd),
    [launches, charityTokens, ethUsd],
  );

  const hasRoutedFunds = useMemo(() => {
    for (const s of statsMap.values()) {
      if (s.totalRaisedUsd && s.totalRaisedUsd > 0) return true;
    }
    return false;
  }, [statsMap]);

  return (
    <section className="impact-hero impact-reveal">
      <div className="impact-hero-glow" aria-hidden />
      <div className="impact-hero-embers" aria-hidden />

      <p className="impact-kicker">Foragepad Impact</p>
      <h1 className="impact-hero-title">
        Launch a token.
        <br />
        <span className="impact-hero-accent">Change a life.</span>
      </h1>
      <p className="impact-hero-lead">
        Trading fees route directly to verified charity wallets — on-chain, from day one.
      </p>

      <div className="impact-hero-actions">
        <Link href="/launch?charity=1" className="impact-btn impact-btn-primary">
          Start Fundraising
        </Link>
        <Link href="#causes" className="impact-btn impact-btn-secondary">
          Explore Causes
        </Link>
      </div>

      <ul className="impact-trust-row" aria-label="Trust guarantees">
        {TRUST_ITEMS.map((item) => (
          <li key={item}>
            <span className="impact-trust-check" aria-hidden>
              ✓
            </span>
            {item}
          </li>
        ))}
      </ul>

      <div className="impact-hero-stats">
        {HERO_STATS.map((s) => (
          <div key={s.label} className="impact-hero-stat">
            <span className="impact-hero-stat-value">{s.value}</span>
            <span className="impact-hero-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {!isLoading && activeCampaigns > 0 && (
        <p className="impact-hero-footnote">
          {activeCampaigns} active {activeCampaigns === 1 ? "campaign" : "campaigns"}
          {hasRoutedFunds ? " · fees routing on-chain" : ""}
        </p>
      )}
    </section>
  );
}
