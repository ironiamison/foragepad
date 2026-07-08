"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseMetadataUri, ipfsToHttp } from "@/lib/metadata";
import { timeAgo, formatEth, shortAddress } from "@/lib/format";
import { DEMO_LAUNCHES, demoGradient } from "@/lib/demo";
import { IconFire, IconRobinhoodChain } from "@/components/icons";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { PreviewBanner, EmptyLaunches } from "@/components/PreviewBanner";

export type TrendItem = {
  id: string;
  href: string | null;
  symbol: string;
  name: string;
  mc: string;
  reserve: string;
  pct: string;
  creator: string;
  timeAgo: string;
  progress: number;
  gradient: string;
  imageUrl?: string;
  isSample?: boolean;
};

type LaunchInfo = {
  token: `0x${string}`;
  curve: `0x${string}`;
  creator: `0x${string}`;
  name: string;
  symbol: string;
  metadataUri: string;
  profile: number;
  createdAt: bigint;
};

const CARD_SPACING = 200;
const MAX_OFFSET = 2;
const ROTATE_MS = 3200;

const GRADIENTS = [
  "linear-gradient(135deg, #7c2d12, #f97316)",
  "linear-gradient(135deg, #431407, #ea580c)",
  "linear-gradient(135deg, #1c1917, #dc2626)",
  "linear-gradient(135deg, #292524, #f97316)",
  "linear-gradient(135deg, #451a03, #fb923c)",
];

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

function slotStyle(offset: number) {
  const abs = Math.abs(offset);
  const x = offset * CARD_SPACING;
  const scale = offset === 0 ? 1.08 : 0.82 - (abs - 1) * 0.06;
  const rotateY = offset * -28;
  const translateZ = offset === 0 ? 60 : -abs * 45;
  const opacity = offset === 0 ? 1 : abs === 1 ? 0.55 : 0.28;

  return {
    transform: `translate3d(calc(-50% + ${x}px), -50%, 0) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${Math.max(0.72, scale)})`,
    opacity,
    zIndex: 10 - abs,
  };
}

function TrendCard({ item, isActive }: { item: TrendItem; isActive: boolean }) {
  const cardClass = `trend-printr-card ${isActive ? "trend-printr-card-active furnace-border" : ""}`;
  const content = (
    <>
      <div className="trend-printr-art" style={item.imageUrl ? undefined : { background: item.gradient }}>
        {item.imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="trend-printr-art-overlay" aria-hidden />
          </>
        ) : (
          <span className="trend-printr-art-label">${item.symbol.slice(0, 3)}</span>
        )}
        <span className="trend-printr-chain" aria-hidden>
          <IconRobinhoodChain size={16} />
        </span>
        {item.isSample && <span className="trend-sample-tag">SAMPLE</span>}
        {item.pct && (
          <span className="trend-printr-pct-wrap furnace-border">
            <span className="trend-printr-pct">{item.pct}</span>
          </span>
        )}
      </div>
      <div className="trend-printr-meta">
        <div className="trend-printr-row">
          <span className="trend-printr-ticker">${item.symbol}</span>
          <span className="trend-printr-creator">{item.creator}</span>
        </div>
        <div className="trend-printr-name">{item.name}</div>
        <div className="furnace-bar-track trend-printr-bar">
          <div className="furnace-bar-fill" style={{ width: `${item.progress}%` }} />
        </div>
        <div className="trend-printr-stats">
          <span><strong>MC</strong> {item.mc}</span>
          <span><strong>Reserve</strong> {item.reserve}</span>
          <span className="trend-printr-time">{item.timeAgo}</span>
        </div>
      </div>
    </>
  );

  if (!item.href) {
    return (
      <div className={cardClass} aria-hidden={!isActive}>
        {content}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={cardClass}
      tabIndex={isActive ? 0 : -1}
      aria-hidden={!isActive}
    >
      {content}
    </Link>
  );
}

export function TrendingWheel({ items }: { items: TrendItem[] }) {
  const [active, setActive] = useState(0);
  const pausedRef = useRef(false);
  const skipTransition = useRef(new Set<string>());
  const prevOffsets = useRef<Map<string, number>>(new Map());
  const itemCount = items.length;

  const goTo = useCallback(
    (index: number) => {
      setActive(mod(index, itemCount));
    },
    [itemCount],
  );

  useEffect(() => {
    setActive(0);
    prevOffsets.current.clear();
    skipTransition.current.clear();
  }, [itemCount]);

  useEffect(() => {
    if (itemCount <= 1) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
      setActive((i) => mod(i + 1, itemCount));
    }, ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [itemCount]);

  useEffect(() => {
    const id = requestAnimationFrame(() => skipTransition.current.clear());
    return () => cancelAnimationFrame(id);
  }, [active]);

  if (items.length === 0) return null;

  return (
    <section className="trend-wheel-section">
      <h2 className="section-title">
        <IconFire size={18} className="fire-icon" /> NOW TRENDING
      </h2>
      <div
        className="trend-wheel-viewport"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        onFocus={() => {
          pausedRef.current = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            pausedRef.current = false;
          }
        }}
      >
        <div className="trend-wheel-track">
          {items.map((item, index) => {
            const offset = shortestOffset(index, active, items.length);
            if (Math.abs(offset) > MAX_OFFSET) {
              prevOffsets.current.delete(item.id);
              return null;
            }
            const prev = prevOffsets.current.get(item.id);
            if (prev !== undefined && Math.abs(offset - prev) > 1) {
              skipTransition.current.add(item.id);
            }
            prevOffsets.current.set(item.id, offset);
            const style = slotStyle(offset);
            const noTransition = skipTransition.current.has(item.id);
            return (
              <div
                key={item.id}
                className={`trend-wheel-slot${noTransition ? " trend-wheel-slot-instant" : ""}`}
                style={style}
                onClick={() => {
                  if (offset !== 0) goTo(index);
                }}
              >
                <TrendCard item={item} isActive={offset === 0} />
              </div>
            );
          })}
        </div>
        {itemCount > 1 && (
          <div className="trend-wheel-dots" aria-hidden>
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`trend-wheel-dot${i === active ? " trend-wheel-dot-active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Show ${item.symbol}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function demoItems(): TrendItem[] {
  return DEMO_LAUNCHES.slice(0, 6).map((d) => ({
    id: d.token,
    href: null,
    symbol: d.symbol,
    name: d.name,
    mc: `$${d.mcap.toFixed(2)}K`,
    reserve: `$${d.vol.toFixed(2)}K`,
    pct: `${d.progress}%`,
    creator: shortAddress(d.creator),
    timeAgo: d.age,
    progress: d.progress,
    gradient: demoGradient(d.hue),
    isSample: true,
  }));
}

export function TrendingSection() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);

  const liveItems = useMemo((): TrendItem[] => {
    return launches.slice(0, 10).map((launch, i) => {
      const meta = parseMetadataUri(launch.metadataUri);
      return {
        id: launch.token,
        href: `/token/${launch.token}`,
        symbol: launch.symbol,
        name: launch.name,
        imageUrl: meta?.image ? ipfsToHttp(meta.image) : undefined,
        mc: `${formatEth(launch.mcapEth)} ETH`,
        reserve: `${formatEth(launch.reserveEth)} ETH`,
        pct: `${launch.progressPct.toFixed(0)}%`,
        creator: shortAddress(launch.creator),
        timeAgo: timeAgo(launch.createdAt),
        progress: launch.graduated ? 100 : launch.progressPct,
        gradient: GRADIENTS[i % GRADIENTS.length],
      };
    });
  }, [launches]);

  if (!preview && count === 0) {
    return (
      <section className="trend-wheel-section">
        <h2 className="section-title">
          <IconFire size={18} className="fire-icon" /> NOW TRENDING
        </h2>
        <EmptyLaunches />
      </section>
    );
  }

  const items = preview ? demoItems() : liveItems;
  if (items.length === 0) return null;

  return (
    <>
      {preview && (
        <PreviewBanner message="Trending wheel shows sample cards until contracts are deployed." />
      )}
      <TrendingWheel items={items} />
    </>
  );
}

export type { LaunchInfo };
