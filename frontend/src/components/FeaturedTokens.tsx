"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FEATURED_DEMO, demoGradient } from "@/lib/demo";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { useMetadata } from "@/hooks/useMetadata";
import { useResolvedImage } from "@/hooks/useTokenImage";
import { ipfsToHttp } from "@/lib/metadata";
import { formatUsd, launchMcapUsd, launchLiquidityUsd } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";
import { timeAgo } from "@/lib/format";
import { IconFire, IconRobinhoodChain } from "@/components/icons";
import { EmptyLaunches } from "@/components/PreviewBanner";

export type FeaturedItem = {
  id: string;
  href: string | null;
  symbol: string;
  name: string;
  mc: string;
  vol: string;
  txs: string;
  change: number;
  progress: number;
  gradient: string;
  age?: string;
  imageUrl?: string;
  metadataUri?: string;
  dexImageUrl?: string;
  isSample?: boolean;
};

const SLOT_W = 220;
const ROTATE_MS = 3600;

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function shortestOffset(itemIndex: number, activeIndex: number, length: number) {
  let d = itemIndex - activeIndex;
  const half = length / 2;
  if (d > half) d -= length;
  if (d < -half) d += length;
  return d;
}

function ForgeCard({ item, active }: { item: FeaturedItem; active: boolean }) {
  const changeCls = item.change >= 0 ? "forge-card-change-up" : "forge-card-change-down";
  const changeLabel = `${item.change >= 0 ? "+" : ""}${item.change}%`;
  const meta = useMetadata(item.metadataUri ?? "");
  const imageUrl = useResolvedImage(
    meta?.image ? ipfsToHttp(meta.image) : null,
    item.dexImageUrl,
    item.imageUrl,
  );

  const inner = (
    <>
      <div className="forge-card-art" style={imageUrl ? undefined : { background: item.gradient }}>
        {imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="forge-card-art-overlay" aria-hidden />
          </>
        ) : (
          <span className="forge-card-art-glyph" aria-hidden>
            ${item.symbol}
          </span>
        )}
        <span className="forge-card-flame" aria-hidden>
          <IconFire size={14} />
        </span>
        <span className={`forge-card-change ${changeCls}`}>{item.href ? changeLabel : "Sample"}</span>
      </div>
      <div className="forge-card-body">
        <div className="forge-card-row">
          <p className="forge-card-ticker">${item.symbol}</p>
          <span className={`forge-card-change-inline ${changeCls}`}>{changeLabel}</span>
        </div>
        <p className="forge-card-name">{item.name}</p>
        <div className="furnace-bar-track forge-card-bar">
          <div className="furnace-bar-fill" style={{ width: `${Math.min(item.progress, 100)}%` }} />
        </div>
        <div className="forge-card-stats">
          <span>
            <strong>MC</strong> {item.mc}
          </span>
          <span>
            <strong>VOL</strong> {item.vol}
          </span>
          <span>
            <strong>TX</strong> {item.txs}
          </span>
        </div>
        <p className="forge-card-chain">
          <IconRobinhoodChain size={12} /> Robinhood Chain
          {item.age ? <span className="forge-card-age">· {item.age}</span> : null}
        </p>
      </div>
    </>
  );

  const cls = `forge-card ${active ? "forge-card-active" : ""}`;
  if (!item.href) return <div className={cls}>{inner}</div>;
  return (
    <Link href={item.href} className={`${cls} no-underline`}>
      {inner}
    </Link>
  );
}

function demoItems(): FeaturedItem[] {
  const changes = [36, 12, 36, 8, -12];
  return FEATURED_DEMO.map((d, i) => ({
    id: d.token,
    href: `/token/${d.token}`,
    symbol: d.symbol,
    name: d.name,
    mc: `$${d.mcap.toFixed(2)}K`,
    vol: `$${d.vol.toFixed(2)}K`,
    txs: String(d.txs),
    change: changes[i] ?? 0,
    progress: d.progress,
    gradient: demoGradient(d.hue),
    age: d.age,
  }));
}

export function FeaturedTokens() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);
  const ethUsd = useEthUsd();
  const [active, setActive] = useState(2);
  const pausedRef = useRef(false);

  const liveItems = useMemo((): FeaturedItem[] => {
    return launches.slice(0, 8).map((l, i) => {
      const dex = l.dex;
      const pct = l.isInstant ? 100 : l.graduated ? 100 : l.progressPct;
      const change = dex ? Math.round(dex.priceChange24h) : Math.round(pct - 50 + (i % 3) * 8);
      return {
        id: l.token,
        href: `/token/${l.token}`,
        symbol: l.symbol,
        name: l.name,
        metadataUri: l.metadataUri,
        dexImageUrl: dex?.imageUrl,
        mc: formatUsd(launchMcapUsd(l, ethUsd)),
        vol: dex ? formatUsd(dex.volume24hUsd) : formatUsd(launchLiquidityUsd(l, ethUsd)),
        txs: dex ? dex.txns24h.toLocaleString() : "—",
        change,
        progress: pct,
        gradient: demoGradient((i * 47) % 360),
        age: timeAgo(l.createdAt),
      };
    });
  }, [launches, ethUsd]);

  const items = preview ? demoItems() : liveItems;
  const itemCount = items.length;

  const goTo = useCallback(
    (index: number) => setActive(mod(index, itemCount)),
    [itemCount],
  );

  useEffect(() => {
    setActive(Math.min(2, Math.max(0, itemCount - 1)));
  }, [itemCount]);

  useEffect(() => {
    if (itemCount <= 1) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const t = window.setInterval(() => {
      if (!pausedRef.current) setActive((i) => mod(i + 1, itemCount));
    }, ROTATE_MS);
    return () => window.clearInterval(t);
  }, [itemCount]);

  if (!preview && count === 0) {
    return (
      <section className="featured-section">
        <div className="featured-head">
          <h2 className="featured-title">
            <IconFire size={18} className="fire-icon" /> Featured
          </h2>
        </div>
        <EmptyLaunches />
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="featured-section">
      <div className="featured-head">
        <h2 className="featured-title">
          <IconFire size={18} className="fire-icon" /> Trending now
        </h2>
        <Link href="/#all-launches" className="featured-viewall">
          All launches
        </Link>
      </div>

      <div
        className="featured-track-wrap"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
      >
        <div className="featured-track">
          {items.map((item, index) => {
            const offset = shortestOffset(index, active, items.length);
            if (Math.abs(offset) > 2) return null;
            const x = offset * SLOT_W;
            const scale = offset === 0 ? 1.12 : 0.88 - Math.abs(offset) * 0.06;
            const opacity = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.65 : 0.35;
            return (
              <div
                key={item.id}
                className="featured-slot"
                style={{
                  transform: `translate(calc(-50% + ${x}px), -50%) scale(${scale})`,
                  opacity,
                  zIndex: 10 - Math.abs(offset),
                }}
                onClick={() => {
                  if (offset !== 0) goTo(index);
                }}
              >
                <ForgeCard item={item} active={offset === 0} />
              </div>
            );
          })}
        </div>
        {itemCount > 1 && (
          <div className="featured-arrows">
            <button type="button" className="featured-arrow" onClick={() => goTo(active - 1)} aria-label="Previous">
              ‹
            </button>
            <button type="button" className="featured-arrow" onClick={() => goTo(active + 1)} aria-label="Next">
              ›
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
