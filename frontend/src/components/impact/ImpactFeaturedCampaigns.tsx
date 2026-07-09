"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useLaunches, type LaunchWithMcap } from "@/hooks/useLaunches";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { useMetadata } from "@/hooks/useMetadata";
import { useResolvedImage } from "@/hooks/useTokenImage";
import { charityDisplayName } from "@/lib/charity";
import { ipfsToHttp } from "@/lib/metadata";
import { formatUsd, launchMcapUsd } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";
import { TokenAvatar } from "@/components/TokenAvatar";

function VerifiedBadge() {
  return (
    <span className="impact-campaign-verified">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Verified wallet
    </span>
  );
}

function CampaignCard({ launch }: { launch: LaunchWithMcap }) {
  const meta = useMetadata(launch.metadataUri);
  const ethUsd = useEthUsd();
  const imageSrc = useResolvedImage(meta?.image ? ipfsToHttp(meta.image) : null, launch.dex?.imageUrl);
  const cause = charityDisplayName(meta, launch.symbol);
  const mcap = launchMcapUsd(launch, ethUsd);
  const description = meta?.description?.trim() || `Trading fees route directly to ${cause}.`;
  const progress = launch.graduated ? 72 : launch.isInstant ? 48 : 28;
  const statusLabel = launch.graduated ? "Graduated" : launch.isInstant ? "Instant pool" : "On curve";

  return (
    <article className="impact-campaign-card">
      <div className="impact-campaign-top">
        <div className="impact-campaign-art">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageSrc} alt="" className="impact-campaign-img" />
          ) : (
            <TokenAvatar symbol={launch.symbol} size={52} ring />
          )}
        </div>
        <div className="impact-campaign-head">
          <h3 className="impact-campaign-name">{launch.name}</h3>
          <p className="impact-campaign-cause">{cause}</p>
        </div>
        <VerifiedBadge />
      </div>

      <p className="impact-campaign-desc">{description.length > 120 ? `${description.slice(0, 117)}…` : description}</p>

      <div className="impact-campaign-raised">
        <span className="impact-campaign-raised-label">Volume routed</span>
        <span className="impact-campaign-raised-value mono">{formatUsd(mcap)}</span>
      </div>

      <div className="impact-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="impact-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="impact-campaign-progress-note">{statusLabel} · fees routing on-chain</p>

      <Link href={`/token/${launch.token}`} className="impact-campaign-cta">
        View campaign
      </Link>
    </article>
  );
}

export function ImpactFeaturedCampaigns() {
  const { launches, isLoading, count } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);

  const campaigns = useMemo(
    () => launches.filter((l) => charityTokens.has(l.token.toLowerCase())).slice(0, 6),
    [launches, charityTokens],
  );

  return (
    <section id="featured-campaigns" className="impact-section impact-campaigns impact-reveal">
      <div className="impact-section-head impact-section-head-row">
        <div>
          <p className="impact-kicker">Community campaigns</p>
          <h2 className="impact-heading">Live on Foragepad</h2>
        </div>
        <Link href="/?profile=Charity" className="impact-link">
          Explore all →
        </Link>
      </div>

      {count === 0 && !isLoading ? (
        <div className="impact-empty impact-empty-panel">
          <p>No campaigns yet.</p>
          <p className="impact-empty-sub">Be the first project to support a cause.</p>
          <Link href="/launch?charity=1" className="impact-btn impact-btn-primary">
            Start fundraising
          </Link>
        </div>
      ) : isLoading && campaigns.length === 0 ? (
        <p className="impact-empty impact-empty-inline">Loading campaigns…</p>
      ) : campaigns.length === 0 ? (
        <div className="impact-empty">
          <p>Campaigns appear here once charity metadata is indexed.</p>
          <Link href="/launch?charity=1" className="impact-btn impact-btn-primary">
            Start fundraising
          </Link>
        </div>
      ) : (
        <div className="impact-campaign-grid">
          {campaigns.map((launch) => (
            <CampaignCard key={launch.token} launch={launch} />
          ))}
        </div>
      )}
    </section>
  );
}
