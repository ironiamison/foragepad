"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { CONTRACTS } from "@/lib/chain";
import { factoryAbi, curveAbi } from "@/lib/abi";
import { parseMetadataUri, ipfsToHttp } from "@/lib/metadata";
import { timeAgo, formatEth, shortAddress } from "@/lib/format";
import { DEMO_LAUNCHES, DemoLaunch, demoGradient } from "@/lib/demo";
import { TokenAvatar } from "@/components/TokenAvatar";
import { IconFire } from "@/components/icons";

const PROFILES = ["Memecoin", "Growth", "Bluechip", "Custom"];

export type LaunchInfo = {
  token: `0x${string}`;
  curve: `0x${string}`;
  creator: `0x${string}`;
  name: string;
  symbol: string;
  metadataUri: string;
  profile: number;
  feeDistribution: number;
  createdAt: bigint;
};

function DemoCard({ demo, featured }: { demo: DemoLaunch; featured: boolean }) {
  const href = demo.token.startsWith("demo-") ? "/launch" : `/token/${demo.token}`;

  return (
    <Link href={href} className="trending-card-wrap shrink-0 no-underline">
      <article className={`trending-card ${featured ? "trending-card-featured" : "trending-card-side"}`}>
        <div className="trending-card-image flex items-center justify-center" style={{ background: demoGradient(demo.hue) }}>
          <TokenAvatar symbol={demo.symbol} hue={demo.hue} size={80} ring={false} />
        </div>
        <div className="trending-card-body">
          <div className="flex items-baseline justify-between gap-2">
            <p className="trending-ticker">${demo.symbol}</p>
            <span className="text-xs text-[var(--text-muted)]">{demo.age}</span>
          </div>
          <p className="truncate text-sm text-[var(--text-secondary)]">{demo.name}</p>
          <p className="mono mt-1 text-[11px] text-[var(--text-muted)]">{shortAddress(demo.creator)}</p>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-[var(--text-muted)]">Graduation</span>
              <span className="mono text-[var(--accent)]">{demo.progress}%</span>
            </div>
            <div className="progress progress-glow">
              <div className="progress-bar" style={{ width: `${demo.progress}%` }} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
            <div>
              <p className="stat-label">MCap</p>
              <p className="mono stat-value">${demo.mcap.toFixed(2)}K</p>
            </div>
            <div>
              <p className="stat-label">Vol</p>
              <p className="mono stat-value">${demo.vol.toFixed(2)}K</p>
            </div>
            <div>
              <p className="stat-label">Txs</p>
              <p className="mono stat-value">{demo.txs.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function TrendingCard({
  launch,
  featured = false,
}: {
  launch: LaunchInfo;
  featured?: boolean;
}) {
  const { data: progress } = useReadContract({
    address: launch.curve,
    abi: curveAbi,
    functionName: "graduationProgressBps",
    chainId: 4663,
  });

  const { data: mcapWei } = useReadContract({
    address: launch.curve,
    abi: curveAbi,
    functionName: "getMarketCapEth",
    chainId: 4663,
    query: { refetchInterval: 20_000 },
  });

  const { data: state } = useReadContract({
    address: launch.curve,
    abi: curveAbi,
    functionName: "curveState",
    chainId: 4663,
    query: { refetchInterval: 20_000 },
  });

  const pct = progress != null ? Number(progress) / 100 : 0;
  const meta = parseMetadataUri(launch.metadataUri);
  const imageSrc = meta?.image ? ipfsToHttp(meta.image) : null;
  const mcap = mcapWei != null ? Number(formatEther(mcapWei)) : 0;
  const ethRes = state ? Number(formatEther(state[0])) : 0;
  const txs = Math.max(1, Math.floor(ethRes * 200 + pct * 10));

  return (
    <Link href={`/token/${launch.token}`} className="trending-card-wrap shrink-0 no-underline">
      <article className={`trending-card ${featured ? "trending-card-featured" : "trending-card-side"}`}>
        <div className="trending-card-image">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="trending-card-fallback">{launch.symbol.slice(0, 1)}</div>
          )}
        </div>
        <div className="trending-card-body">
          <div className="flex items-baseline justify-between gap-2">
            <p className="trending-ticker">${launch.symbol}</p>
            <span className="text-xs text-[var(--text-muted)]">{timeAgo(launch.createdAt)}</span>
          </div>
          <p className="truncate text-sm text-[var(--text-secondary)]">{launch.name}</p>
          <p className="mono mt-1 text-[11px] text-[var(--text-muted)]">{shortAddress(launch.creator)}</p>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-[var(--text-muted)]">Graduation</span>
              <span className="mono text-[var(--accent)]">{pct.toFixed(0)}%</span>
            </div>
            <div className="progress progress-glow">
              <div className="progress-bar" style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
            <div>
              <p className="stat-label">MCap</p>
              <p className="mono stat-value">{formatEth(mcap)} ETH</p>
            </div>
            <div>
              <p className="stat-label">Vol</p>
              <p className="mono stat-value">{formatEth(ethRes)} ETH</p>
            </div>
            <div>
              <p className="stat-label">Txs</p>
              <p className="mono stat-value">{txs}</p>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

function TrendingRow({ id, index, total }: { id: number; index: number; total: number }) {
  const { data } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "getLaunch",
    args: [BigInt(id)],
    chainId: 4663,
  });

  if (!data) return null;
  const featured = total <= 1 ? true : index === Math.floor(total / 2);
  return <TrendingCard launch={data as LaunchInfo} featured={featured} />;
}

export function TrendingCarousel({ useDemo = false }: { useDemo?: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  const { data: count, isLoading } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "launchCount",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.factory && !useDemo, refetchInterval: 20_000 },
  });

  const n = count != null ? Number(count) : 0;
  const ids = Array.from({ length: Math.min(n, 12) }, (_, i) => n - 1 - i);
  const showDemo = useDemo || !CONTRACTS.factory || n === 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !trackRef.current || !showDemo) return;
    const el = trackRef.current;
    const center = el.scrollWidth / 2 - el.clientWidth / 2;
    el.scrollTo({ left: center, behavior: "smooth" });
  }, [mounted, showDemo]);

  return (
    <section className="trending-section">
      <h2 className="section-title">
        <IconFire size={18} className="fire-icon" /> NOW TRENDING
      </h2>

      {showDemo ? (
        <>
          {!CONTRACTS.factory && (
            <p className="demo-banner">
              Preview mode — deploy contracts to go live.{" "}
              <Link href="/launch" className="text-[var(--accent)]">
                Launch first token →
              </Link>
            </p>
          )}
          <div ref={trackRef} className="trending-track">
            {DEMO_LAUNCHES.map((demo, i) => (
              <DemoCard key={demo.token} demo={demo} featured={i === 2} />
            ))}
          </div>
        </>
      ) : isLoading ? (
        <div className="trending-track">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="trending-card-wrap shrink-0">
              <div className="trending-card animate-pulse">
                <div className="trending-card-image bg-[var(--surface-2)]" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div ref={trackRef} className="trending-track">
          {ids.map((id, i) => (
            <TrendingRow key={id} id={id} index={i} total={ids.length} />
          ))}
        </div>
      )}
    </section>
  );
}
