"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ExploreToolbar, ExploreSortMode } from "@/components/ExploreToolbar";
import { PreviewBanner, EmptyLaunches } from "@/components/PreviewBanner";
import { isPreviewMode } from "@/lib/appMode";
import { DEMO_LAUNCHES, type DemoLaunch } from "@/lib/demo";
import { TokenAvatar } from "@/components/TokenAvatar";
import { useLaunches, type LaunchWithMcap } from "@/hooks/useLaunches";
import { useMetadata } from "@/hooks/useMetadata";
import { useResolvedImage } from "@/hooks/useTokenImage";
import { ipfsToHttp } from "@/lib/metadata";
import { shortAddress, timeAgo } from "@/lib/format";
import { ethToUsd, formatUsd, launchMcapUsd, launchLiquidityUsd } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";
import { sortDemoLaunches, sortLaunches } from "@/lib/exploreSort";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { isCharityLaunch } from "@/lib/charity";

const PROFILES = ["Memecoin", "Growth", "Bluechip", "Custom"];

function SocialDots({ meta }: { meta: ReturnType<typeof useMetadata> }) {
  if (!meta) return null;
  const links = [
    meta.twitter && "X",
    meta.telegram && "TG",
    meta.discord && "DC",
  ].filter(Boolean);
  if (links.length === 0) return null;
  return (
    <span className="explore-card-social">
      {links.map((l) => (
        <span key={l} className="explore-card-social-dot">
          {l}
        </span>
      ))}
    </span>
  );
}

function LiveExploreCard({
  launch,
  flash,
}: {
  launch: LaunchWithMcap;
  flash?: boolean;
}) {
  const meta = useMetadata(launch.metadataUri);
  const ethUsd = useEthUsd();
  const charity = isCharityLaunch(meta);
  const imageSrc = useResolvedImage(meta?.image ? ipfsToHttp(meta.image) : null, launch.dex?.imageUrl);
  const isInstant = !!launch.isInstant;
  const graduated = !isInstant && (launch.graduated || launch.progressPct >= 100);
  const dex = launch.dex;
  const mcapUsd = formatUsd(launchMcapUsd(launch, ethUsd));
  const volUsd = dex
    ? formatUsd(dex.volume24hUsd)
    : launch.reserveEth > 0
      ? formatUsd(ethToUsd(launch.reserveEth, ethUsd))
      : "$0";
  const liqUsd = formatUsd(launchLiquidityUsd(launch, ethUsd));
  const change = dex?.priceChange24h;
  const changeLabel =
    change != null ? `${change >= 0 ? "+" : ""}${change.toFixed(change >= 100 || change <= -100 ? 0 : 1)}%` : liqUsd;

  return (
    <Link
      href={`/token/${launch.token}`}
      className={`explore-card no-underline ${flash ? "explore-card-flash" : ""}`}
    >
      <div className="explore-card-top">
        {imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageSrc} alt="" className="explore-card-img" />
        ) : (
          <TokenAvatar symbol={launch.symbol} size={56} progress={launch.progressPct} ring />
        )}
        <div className="explore-card-head min-w-0 flex-1">
          <div className="explore-card-title-row">
            <h3 className="explore-card-name">{launch.name}</h3>
            {graduated && <span className="explore-card-graduated">Graduated</span>}
            {isInstant && !charity && <span className="explore-card-graduated">Live</span>}
            {charity && <span className="explore-card-charity">Charity</span>}
          </div>
          <p className="explore-card-ticker">${launch.symbol}</p>
          {meta?.description && (
            <p className="explore-card-desc">{meta.description}</p>
          )}
          <SocialDots meta={meta} />
        </div>
        {(graduated || isInstant) && <span className="explore-card-dex">Uniswap</span>}
      </div>

      {isInstant ? (
        <div className="explore-card-progress">
          <span>Trading live on Uniswap V3</span>
          <span className="mono">DEX</span>
        </div>
      ) : (
        <>
          <div className="explore-card-progress">
            <span>Graduation progress</span>
            <span className="mono">{launch.progressPct.toFixed(1)}%</span>
          </div>
          <div className="explore-card-progress-track">
            <div className="explore-card-progress-fill" style={{ width: `${Math.min(launch.progressPct, 100)}%` }} />
          </div>
        </>
      )}

      <div className="explore-card-stats">
        <div>
          <span className="explore-card-stat-label">Market cap</span>
          <span className="explore-card-stat-value">{mcapUsd}</span>
        </div>
        <div>
          <span className="explore-card-stat-label">24h volume</span>
          <span className="explore-card-stat-value">{volUsd}</span>
        </div>
        <div>
          <span className="explore-card-stat-label">{change != null ? "24h" : "Liquidity"}</span>
          <span
            className="explore-card-stat-value"
            style={change != null ? { color: change >= 0 ? "#34d399" : "#f87171" } : undefined}
          >
            {changeLabel}
          </span>
        </div>
      </div>

      <p className="explore-card-foot">
        By <span className="mono">{shortAddress(launch.creator)}</span>
        <span>· {timeAgo(launch.createdAt)}</span>
        <span className="tag explore-card-profile">{PROFILES[launch.profile] ?? "Custom"}</span>
      </p>
    </Link>
  );
}

function DemoExploreCard({ demo }: { demo: DemoLaunch }) {
  const graduated = demo.graduated || demo.progress >= 100;

  return (
    <Link href={`/token/${demo.token}`} className="explore-card explore-card-preview no-underline">
      <div className="explore-card-top">
        <TokenAvatar symbol={demo.symbol} size={56} progress={demo.progress} ring />
        <div className="explore-card-head min-w-0 flex-1">
          <div className="explore-card-title-row">
            <h3 className="explore-card-name">{demo.name}</h3>
            {graduated && <span className="explore-card-graduated">Graduated</span>}
            <span className="sample-tag">Sample</span>
          </div>
          <p className="explore-card-ticker">${demo.symbol}</p>
        </div>
        {graduated && <span className="explore-card-dex">Uniswap</span>}
      </div>

      <div className="explore-card-progress">
        <span>Graduation progress</span>
        <span className="mono">{demo.progress.toFixed(1)}%</span>
      </div>
      <div className="explore-card-progress-track">
        <div className="explore-card-progress-fill" style={{ width: `${demo.progress}%` }} />
      </div>

      <div className="explore-card-stats">
        <div>
          <span className="explore-card-stat-label">Market cap</span>
          <span className="explore-card-stat-value">{formatUsd(demo.mcap * 1000)}</span>
        </div>
        <div>
          <span className="explore-card-stat-label">ATH</span>
          <span className="explore-card-stat-value">{formatUsd(demo.mcap * 1000 * 1.15)}</span>
        </div>
        <div>
          <span className="explore-card-stat-label">24h volume</span>
          <span className="explore-card-stat-value">{formatUsd(demo.vol * 1000)}</span>
        </div>
      </div>

      <p className="explore-card-foot">
        By <span className="mono">{shortAddress(demo.creator)}</span>
        <span>· {demo.age}</span>
        <span className="tag explore-card-profile">{demo.profile}</span>
      </p>
    </Link>
  );
}

export function ExploreFeed() {
  const searchParams = useSearchParams();
  const initialProfile = searchParams.get("profile") === "Charity" ? "Charity" : "ALL";
  const [sort, setSort] = useState<ExploreSortMode>("trending");
  const [profileFilter, setProfileFilter] = useState(initialProfile);
  const { count, launches, isLoading } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);
  const prevOrderRef = useRef<string[]>([]);
  const [flashTokens, setFlashTokens] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (searchParams.get("profile") === "Charity") setProfileFilter("Charity");
  }, [searchParams]);

  const preview = isPreviewMode(count);

  const filteredDemo = useMemo(() => {
    const list = DEMO_LAUNCHES.filter(
      (d) => profileFilter === "ALL" || d.profile === profileFilter,
    );
    return sortDemoLaunches(list, sort);
  }, [profileFilter, sort]);

  const liveLaunches = useMemo(() => {
    const list = launches.filter((l) => {
      if (profileFilter === "ALL") return true;
      if (profileFilter === "Charity") return charityTokens.has(l.token.toLowerCase());
      return PROFILES[l.profile] === profileFilter;
    });
    return sortLaunches(list, sort);
  }, [launches, profileFilter, sort, charityTokens]);

  useEffect(() => {
    if (preview) return;
    const order = liveLaunches.map((l) => l.token);
    const prev = prevOrderRef.current;
    const moved = new Set<string>();
    order.forEach((token, i) => {
      const prevIdx = prev.indexOf(token);
      if (prevIdx !== -1 && prevIdx > i) moved.add(token);
    });
    prevOrderRef.current = order;
    if (moved.size > 0) {
      setFlashTokens(moved);
      const t = window.setTimeout(() => setFlashTokens(new Set()), 900);
      return () => window.clearTimeout(t);
    }
  }, [liveLaunches, preview]);

  return (
    <section className="explore-feed">
      {preview && <PreviewBanner message="Sample tokens shown until the factory is deployed." />}

      <ExploreToolbar
        sort={sort}
        onSortChange={setSort}
        profileFilter={profileFilter}
        onProfileChange={setProfileFilter}
        launchCount={preview ? DEMO_LAUNCHES.length : count}
        live={!preview && count > 0}
      />

      <p className="explore-live-hint">
        {preview
          ? "Preview layout — live mode reorders cards as on-chain activity updates."
          : "Live — cards flash and jump to the top as activity updates."}
      </p>

      <div className="explore-card-grid mt-4">
        {preview ? (
          filteredDemo.map((demo) => <DemoExploreCard key={demo.token} demo={demo} />)
        ) : count === 0 && !isLoading ? (
          <EmptyLaunches />
        ) : (
          liveLaunches.map((launch) => (
            <LiveExploreCard
              key={launch.token}
              launch={launch}
              flash={flashTokens.has(launch.token)}
            />
          ))
        )}
      </div>
    </section>
  );
}
