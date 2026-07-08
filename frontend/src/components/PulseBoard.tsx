"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ipfsToHttp } from "@/lib/metadata";
import { useMetadata } from "@/hooks/useMetadata";
import { useResolvedImage } from "@/hooks/useTokenImage";
import { timeAgo, formatEth, shortAddress } from "@/lib/format";
import { PULSE_DEMO, type PulseDemoToken } from "@/lib/demo";
import { isPreviewMode } from "@/lib/appMode";
import { formatUsd, launchMcapUsd } from "@/lib/market";
import { useLaunches } from "@/hooks/useLaunches";
import { PreviewBanner, EmptyLaunches } from "@/components/PreviewBanner";
import { TokenAvatar } from "@/components/TokenAvatar";
import { PulseHeroStats } from "@/components/PulseHeroStats";
import { PulseLiveActivity } from "@/components/PulseLiveActivity";
import { demoGradient } from "@/lib/tokenArt";

type ColumnId = "new" | "almost" | "graduated";

type PulseToken = {
  id: string;
  href: string | null;
  symbol: string;
  name: string;
  creator: string;
  mcapUsd: string;
  mcapEth: string;
  progress: number;
  age: string;
  eta?: string;
  imageUrl?: string | null;
  metadataUri?: string;
  dexImageUrl?: string;
  hue: number;
  isSample?: boolean;
};

function PulseTokenAvatar({
  token,
  size,
  progress,
  ring,
}: {
  token: PulseToken;
  size: number;
  progress: number;
  ring?: boolean;
}) {
  const meta = useMetadata(token.metadataUri ?? "");
  const imageUrl = useResolvedImage(
    meta?.image ? ipfsToHttp(meta.image) : null,
    token.dexImageUrl,
    token.imageUrl,
  );
  return (
    <TokenAvatar symbol={token.symbol} size={size} progress={progress} imageUrl={imageUrl} hue={token.hue} ring={ring} />
  );
}

import { IconAlmostGrad, IconGraduated, IconNewCreated } from "@/components/icons";

const COLUMNS: {
  id: ColumnId;
  title: string;
  Icon: typeof IconNewCreated;
  footer: string;
}[] = [
  { id: "new", title: "Newly created", Icon: IconNewCreated, footer: "Browse new" },
  { id: "almost", title: "Almost graduated", Icon: IconAlmostGrad, footer: "Browse graduating" },
  { id: "graduated", title: "Graduated", Icon: IconGraduated, footer: "Browse graduated" },
];

function formatMcapUsd(k: number): string {
  if (k >= 1000) return `$${(k / 1000).toFixed(2)}M`;
  return `$${k.toFixed(1)}K`;
}

function formatMcapEth(n: number): string {
  if (n >= 100) return n.toFixed(1);
  return n.toFixed(2);
}

function demoToPulse(d: PulseDemoToken): PulseToken {
  return {
    id: d.token,
    href: null,
    symbol: d.symbol,
    name: d.name,
    creator: d.creator,
    mcapUsd: formatMcapUsd(d.mcapUsd),
    mcapEth: formatMcapEth(d.mcapEth),
    progress: d.progress,
    age: d.age,
    eta: d.eta,
    hue: d.hue,
    isSample: true,
  };
}

function estimateEta(progress: number): string {
  const remaining = Math.max(0, 100 - progress);
  if (remaining <= 5) return "<5m";
  if (remaining <= 15) return `${Math.round(remaining)}m`;
  if (remaining <= 40) return `${Math.round(remaining * 1.2)}m`;
  return `${Math.round(remaining / 2)}h`;
}

function NewRow({ token }: { token: PulseToken }) {
  const body = (
    <>
      <PulseTokenAvatar token={token} size={44} progress={token.progress} />
      <div className="pulse-row-main">
        <div className="pulse-row-title">
          <span className="pulse-row-ticker">${token.symbol}</span>
          <span className="pulse-row-name">{token.name}</span>
        </div>
        <span className="pulse-row-creator mono">{shortAddress(token.creator, 4)}</span>
      </div>
      <div className="pulse-row-side">
        <span className="pulse-row-side-label">MCAP</span>
        <span className="pulse-row-mcap-usd">{token.mcapUsd}</span>
        <span className="pulse-row-mcap-eth mono">{token.mcapEth} ETH</span>
        <span className="pulse-row-age">{token.age}</span>
      </div>
    </>
  );

  const cls = "pulse-row pulse-row--new";
  if (token.href) {
    return (
      <Link href={token.href} className={`${cls} no-underline`}>
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}

function AlmostRow({ token }: { token: PulseToken }) {
  const body = (
    <>
      <PulseTokenAvatar token={token} size={44} progress={token.progress} ring />
      <div className="pulse-row-main pulse-row-main--wide">
        <div className="pulse-row-title">
          <span className="pulse-row-ticker">${token.symbol}</span>
          <span className="pulse-row-name">{token.name}</span>
        </div>
        <div className="pulse-row-progress-wrap">
          <div className="pulse-row-progress-track">
            <div className="pulse-row-progress-fill" style={{ width: `${token.progress}%` }} />
          </div>
          <span className="pulse-row-progress-pct">{token.progress}%</span>
        </div>
      </div>
      <div className="pulse-row-side">
        <span className="pulse-row-side-label">MCAP</span>
        <span className="pulse-row-mcap-usd">{token.mcapUsd}</span>
        <span className="pulse-row-mcap-eth mono">{token.mcapEth} ETH</span>
        <span className="pulse-row-eta">ETA {token.eta ?? estimateEta(token.progress)}</span>
      </div>
    </>
  );

  const cls = "pulse-row pulse-row--almost";
  if (token.href) {
    return (
      <Link href={token.href} className={`${cls} no-underline`}>
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}

function GraduatedRow({ token }: { token: PulseToken }) {
  const body = (
    <>
      <PulseTokenAvatar token={token} size={44} progress={100} />
      <div className="pulse-row-main">
        <div className="pulse-row-title">
          <span className="pulse-row-ticker">${token.symbol}</span>
          <span className="pulse-row-name">{token.name}</span>
        </div>
      </div>
      <div className="pulse-row-side">
        <span className="pulse-row-side-label">MCAP</span>
        <span className="pulse-row-mcap-usd">{token.mcapUsd}</span>
        <span className="pulse-row-mcap-eth mono">{token.mcapEth} ETH</span>
        <span className="pulse-row-age">{token.age}</span>
      </div>
    </>
  );

  const cls = "pulse-row pulse-row--graduated";
  if (token.href) {
    return (
      <Link href={token.href} className={`${cls} no-underline`}>
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}

function PulseColumn({
  column,
  tokens,
}: {
  column: (typeof COLUMNS)[number];
  tokens: PulseToken[];
}) {
  const { Icon, title, id, footer } = column;

  return (
    <section className={`pulse-column pulse-column--${id}`}>
      <header className="pulse-column-head">
        <div className="pulse-column-title">
          <span className="pulse-column-icon-wrap">
            <Icon size={16} className="pulse-column-icon" />
          </span>
          <h2>{title}</h2>
          <span className="pulse-column-count">{tokens.length}</span>
        </div>
        <Link href={`/pulse#${id}`} className="pulse-column-viewall">
          See all
        </Link>
      </header>

      <div className="pulse-column-list">
        {tokens.length === 0 ? (
          <p className="pulse-empty">Nothing here yet — launches appear after deploy.</p>
        ) : (
          tokens.map((t) => {
            if (id === "almost") return <AlmostRow key={t.id} token={t} />;
            if (id === "graduated") return <GraduatedRow key={t.id} token={t} />;
            return <NewRow key={t.id} token={t} />;
          })
        )}
      </div>

      <footer className="pulse-column-foot">
        <Link href={`/pulse#${id}`} className="pulse-column-foot-btn">
          {footer} →
        </Link>
      </footer>
    </section>
  );
}

function bucketLive(progress: number, graduated: boolean): ColumnId {
  if (graduated || progress >= 100) return "graduated";
  if (progress >= 65) return "almost";
  return "new";
}

export function PulseBoard() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);

  const columnTokens = useMemo(() => {
    const buckets: Record<ColumnId, PulseToken[]> = {
      new: [],
      almost: [],
      graduated: [],
    };

    if (preview) {
      for (const d of PULSE_DEMO) {
        buckets[d.bucket].push(demoToPulse(d));
      }
      return buckets;
    }

    for (const launch of launches) {
      const progress = launch.graduated ? 100 : launch.progressPct;
      // Instant-pool tokens are born on a DEX — they don't "graduate", so they
      // belong in "Newly created" rather than the graduation bucket.
      const bucket = launch.isInstant ? "new" : bucketLive(progress, launch.graduated);

      const token: PulseToken = {
        id: launch.token,
        href: `/token/${launch.token}`,
        symbol: launch.symbol,
        name: launch.name,
        creator: launch.creator,
        mcapUsd: formatUsd(launchMcapUsd(launch)),
        mcapEth: formatEth(launch.mcapEth),
        progress,
        age: timeAgo(launch.createdAt),
        eta: bucket === "almost" ? estimateEta(progress) : undefined,
        metadataUri: launch.metadataUri,
        dexImageUrl: launch.dex?.imageUrl,
        hue: (launch.launchId * 47) % 360,
      };

      buckets[bucket].push(token);
    }

    return buckets;
  }, [preview, launches]);

  return (
    <div className="pulse-board">
      <header className="pulse-hero-mock">
        <div className="pulse-hero-mock-left">
          <h1 className="pulse-hero-mock-title">Pulse</h1>
          <p className="pulse-hero-mock-sub">
            New launches, curve progress, and Uniswap graduations on Robinhood Chain.
          </p>
        </div>
        <PulseHeroStats />
      </header>

      {preview && (
        <PreviewBanner message="Sample tokens for layout. Real data after deploy." />
      )}

      {!preview && count === 0 ? (
        <EmptyLaunches />
      ) : (
        <div className="pulse-columns">
          {COLUMNS.map((col) => (
            <PulseColumn key={col.id} column={col} tokens={columnTokens[col.id]} />
          ))}
        </div>
      )}

      <PulseLiveActivity />
    </div>
  );
}
