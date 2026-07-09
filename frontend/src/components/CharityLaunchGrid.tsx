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

function CharityCard({ launch }: { launch: LaunchWithMcap }) {
  const meta = useMetadata(launch.metadataUri);
  const ethUsd = useEthUsd();
  const imageSrc = useResolvedImage(meta?.image ? ipfsToHttp(meta.image) : null, launch.dex?.imageUrl);
  const cause = charityDisplayName(meta, launch.symbol);
  const mcap = formatUsd(launchMcapUsd(launch, ethUsd));

  return (
    <Link href={`/token/${launch.token}`} className="charity-card no-underline">
      <div className="charity-card-art">
        {imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageSrc} alt="" className="charity-card-img" />
        ) : (
          <TokenAvatar symbol={launch.symbol} size={56} ring />
        )}
      </div>
      <div className="charity-card-body">
        <div className="charity-card-row">
          <h3 className="charity-card-name">{launch.name}</h3>
          <span className="charity-card-ticker mono">${launch.symbol}</span>
        </div>
        <p className="charity-card-cause">→ {cause}</p>
        <div className="charity-card-meta">
          <span>Mcap {mcap}</span>
          {launch.isInstant ? <span className="charity-card-pill">Instant pool</span> : launch.graduated ? <span className="charity-card-pill">Graduated</span> : <span className="charity-card-pill">On curve</span>}
        </div>
      </div>
    </Link>
  );
}

export function CharityLaunchGrid({ compact }: { compact?: boolean }) {
  const { launches, isLoading, count } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);

  const charityLaunches = useMemo(
    () => launches.filter((l) => charityTokens.has(l.token.toLowerCase())),
    [launches, charityTokens],
  );

  if (count === 0 && !isLoading) {
    return (
      <div className="charity-empty">
        <p>No charity launches yet — yours could be first.</p>
        <Link href="/launch?charity=1" className="btn btn-primary">
          Launch for a cause
        </Link>
      </div>
    );
  }

  if (isLoading && charityLaunches.length === 0) {
    return <p className="charity-empty">Loading charity launches…</p>;
  }

  if (charityLaunches.length === 0) {
    return (
      <div className="charity-empty">
        <p>Charity launches appear here once metadata is indexed. Launch with the charity preset to be listed.</p>
        <Link href="/launch?charity=1" className="btn btn-primary">
          Launch for a cause
        </Link>
      </div>
    );
  }

  return (
    <div className={`charity-card-grid${compact ? " charity-card-grid-compact" : ""}`}>
      {charityLaunches.map((launch) => (
        <CharityCard key={launch.token} launch={launch} />
      ))}
    </div>
  );
}
