"use client";

import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { platformAggregates, formatUsd } from "@/lib/market";

function MiniSparkline({ variant = "line" }: { variant?: "line" | "bars" }) {
  if (variant === "bars") {
    return (
      <svg className="pulse-stat-chart" viewBox="0 0 64 24" aria-hidden>
        <rect x="4" y="14" width="6" height="8" fill="rgba(249,115,22,0.5)" rx="1" />
        <rect x="14" y="10" width="6" height="12" fill="rgba(249,115,22,0.65)" rx="1" />
        <rect x="24" y="6" width="6" height="16" fill="rgba(251,191,36,0.7)" rx="1" />
        <rect x="34" y="8" width="6" height="14" fill="rgba(249,115,22,0.6)" rx="1" />
        <rect x="44" y="4" width="6" height="18" fill="rgba(251,191,36,0.85)" rx="1" />
        <rect x="54" y="2" width="6" height="20" fill="rgba(249,115,22,0.9)" rx="1" />
      </svg>
    );
  }
  return (
    <svg className="pulse-stat-chart" viewBox="0 0 64 24" aria-hidden>
      <path
        d="M2 18 L12 14 L22 16 L32 10 L42 12 L52 6 L62 8"
        fill="none"
        stroke="url(#pulse-spark)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="pulse-spark" x1="0" y1="0" x2="64" y2="0">
          <stop stopColor="#f97316" />
          <stop offset="1" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
    </svg>
  );
}

type StatCard = {
  label: string;
  value: string;
  delta: string;
  deltaUp?: boolean;
  chart: "line" | "bars";
};

export function PulseHeroStats() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);

  const agg = platformAggregates(launches);

  const stats: StatCard[] = preview
    ? [
        { label: "Live tokens", value: "—", delta: "After deploy", chart: "line" },
        { label: "Trading on DEX", value: "—", delta: "Indexer pending", chart: "bars" },
        { label: "Volume (24h)", value: "—", delta: "On-chain only", chart: "line" },
        { label: "Network", value: "Robinhood", delta: "Chain 4663", chart: "line" },
      ]
    : [
        { label: "Live tokens", value: String(count), delta: "on-chain", deltaUp: true, chart: "line" },
        { label: "Trading on DEX", value: String(agg.dexLive), delta: `${agg.graduated} graduated`, deltaUp: true, chart: "bars" },
        {
          label: "Volume (24h)",
          value: agg.volume24hUsd > 0 ? formatUsd(agg.volume24hUsd) : "—",
          delta: agg.volume24hUsd > 0 ? `${agg.txns24h.toLocaleString()} txns` : "no DEX trades",
          deltaUp: agg.volume24hUsd > 0 ? true : undefined,
          chart: "line",
        },
        { label: "Network", value: "Robinhood", delta: "Chain 4663", deltaUp: true, chart: "line" },
      ];

  return (
    <div className="pulse-stats-row">
      {preview && <span className="pulse-stats-sample">Layout preview</span>}
      {stats.map((s) => (
        <div key={s.label} className="pulse-stat-card">
          <div className="pulse-stat-top">
            <p className="pulse-stat-label">{s.label}</p>
            {!preview && <MiniSparkline variant={s.chart} />}
          </div>
          <p className="pulse-stat-value">{s.value}</p>
          <p className={`pulse-stat-delta ${s.deltaUp === false ? "pulse-stat-delta-down" : "pulse-stat-delta-up"}`}>
            {s.delta}
          </p>
        </div>
      ))}
    </div>
  );
}
