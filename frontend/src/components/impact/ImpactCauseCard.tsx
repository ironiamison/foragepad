"use client";

import Link from "next/link";
import { CauseLogoBanner } from "@/components/impact/CauseLogo";
import { charityLaunchHref } from "@/lib/verifiedCauses";
import {
  formatCampaignCount,
  formatRaised,
  recentDonationLabel,
  walletStatusLabel,
  type CauseWithStats,
} from "@/lib/impactCauseStats";

function VerifiedBadge() {
  return (
    <span className="impact-verified-badge">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Verified
    </span>
  );
}

export function ImpactCauseCard({
  cause,
  featured,
}: {
  cause: CauseWithStats;
  featured?: boolean;
}) {
  const { stats } = cause;

  return (
    <article className={`impact-cause-card-v2${featured ? " impact-cause-card-v2-featured" : ""}`}>
      <div className="impact-cause-card-v2-banner">
        <CauseLogoBanner id={cause.id} name={cause.name} logoUrl={cause.logoUrl} />
        <VerifiedBadge />
      </div>

      <div className="impact-cause-card-v2-body">
        <div className="impact-cause-card-v2-head">
          <span className="impact-cause-chip">{cause.category}</span>
          <h3 className="impact-cause-card-v2-title">{cause.name}</h3>
          <p className="impact-cause-card-v2-desc">{cause.description}</p>
        </div>

        <div className="impact-cause-card-v2-metrics">
          <div className="impact-cause-metric">
            <span className="impact-cause-metric-label">Total raised</span>
            <span className="impact-cause-metric-value">
              {stats.totalRaisedUsd ? formatRaised(stats.totalRaisedUsd) : "—"}
            </span>
          </div>
          <div className="impact-cause-metric">
            <span className="impact-cause-metric-label">Campaigns</span>
            <span className="impact-cause-metric-value impact-cause-metric-value-sm">
              {formatCampaignCount(stats.campaignCount)}
            </span>
          </div>
          <div className="impact-cause-metric impact-cause-metric-wide">
            <span className="impact-cause-metric-label">Recent activity</span>
            <span className="impact-cause-metric-value impact-cause-metric-value-sm">
              {recentDonationLabel(stats)}
            </span>
          </div>
        </div>

        <p className="impact-cause-wallet-status">{walletStatusLabel(cause)}</p>

        <div className="impact-cause-card-v2-actions">
          <Link href={charityLaunchHref(cause)} className="impact-btn impact-btn-primary impact-btn-sm">
            Launch for this cause
          </Link>
          <a
            href={cause.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="impact-cause-site-link"
          >
            View official website ↗
          </a>
        </div>
      </div>
    </article>
  );
}

export function ImpactFeaturedCauseCard({ cause }: { cause: CauseWithStats }) {
  const { stats } = cause;

  return (
    <article className="impact-featured-cause-card">
      <div className="impact-featured-cause-banner">
        <CauseLogoBanner id={cause.id} name={cause.name} logoUrl={cause.logoUrl} />
      </div>

      <div className="impact-featured-cause-body">
        <div className="impact-featured-cause-top">
          <span className="impact-cause-chip">{cause.category}</span>
          <span className="impact-verified-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Verified
          </span>
        </div>

        <h3 className="impact-featured-cause-title">{cause.name}</h3>
        <p className="impact-featured-cause-desc">{cause.description}</p>

        <dl className="impact-featured-cause-stats">
          <div>
            <dt>Total raised</dt>
            <dd>{stats.totalRaisedUsd ? formatRaised(stats.totalRaisedUsd) : "—"}</dd>
          </div>
          <div>
            <dt>Campaigns</dt>
            <dd>{formatCampaignCount(stats.campaignCount)}</dd>
          </div>
          <div className="impact-featured-cause-stats-wide">
            <dt>Recent activity</dt>
            <dd>{recentDonationLabel(stats)}</dd>
          </div>
        </dl>

        <Link href={charityLaunchHref(cause)} className="impact-btn impact-btn-primary">
          Launch for this cause
        </Link>
      </div>
    </article>
  );
}
