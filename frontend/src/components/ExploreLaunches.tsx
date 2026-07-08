"use client";

import Link from "next/link";
import { useState } from "react";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { CONTRACTS } from "@/lib/chain";
import { factoryAbi, curveAbi } from "@/lib/abi";
import { parseMetadataUri, ipfsToHttp } from "@/lib/metadata";
import { timeAgo, formatEth } from "@/lib/format";
import type { LaunchInfo } from "@/components/TrendingCarousel";
import { TokenAvatar } from "@/components/TokenAvatar";

const PROFILES = ["Memecoin", "Growth", "Bluechip", "Custom"] as const;
type ProfileFilter = "ALL" | (typeof PROFILES)[number];

function LaunchCard({ launch }: { launch: LaunchInfo }) {
  const progress = useReadContract({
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

  const pct = progress.data != null ? Number(progress.data) / 100 : 0;
  const meta = parseMetadataUri(launch.metadataUri);
  const imageSrc = meta?.image ? ipfsToHttp(meta.image) : null;
  const mcap = mcapWei != null ? Number(formatEther(mcapWei)) : 0;

  return (
    <Link href={`/token/${launch.token}`} className="feed-row no-underline">
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageSrc} alt="" className="feed-row-img" />
      ) : (
        <TokenAvatar symbol={launch.symbol} size={48} className="feed-row-img" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-semibold">${launch.symbol}</p>
          <span className="text-sm text-[var(--text-muted)] truncate">{launch.name}</span>
        </div>
        <p className="mono text-xs text-[var(--text-muted)]">{formatEth(mcap)} ETH mcap · {timeAgo(launch.createdAt)}</p>
      </div>
      <div className="hidden w-32 sm:block">
        <div className="progress progress-glow">
          <div className="progress-bar" style={{ width: `${Math.min(pct, 100)}%` }} />
        </div>
        <p className="mt-1 text-right text-[11px] text-[var(--text-muted)]">{pct.toFixed(0)}%</p>
      </div>
      <span className="tag shrink-0">{PROFILES[launch.profile] ?? "Custom"}</span>
    </Link>
  );
}

function LaunchRow({ id, filter }: { id: number; filter: ProfileFilter }) {
  const { data } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "getLaunch",
    args: [BigInt(id)],
    chainId: 4663,
  });

  if (!data) return null;
  const launch = data as LaunchInfo;
  if (filter !== "ALL" && PROFILES[launch.profile] !== filter) return null;
  return <LaunchCard launch={launch} />;
}

export function ExploreLaunches() {
  const [filter, setFilter] = useState<ProfileFilter>("ALL");

  const { data: count } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "launchCount",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.factory, refetchInterval: 20_000 },
  });

  const n = count != null ? Number(count) : 0;
  const ids = Array.from({ length: n }, (_, i) => n - 1 - i);
  const filters: ProfileFilter[] = ["ALL", ...PROFILES];

  if (!CONTRACTS.factory || n === 0) return null;

  return (
    <section className="mt-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title !text-left">ALL LAUNCHES</h2>
        <div className="filter-row">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`filter-pill ${filter === f ? "filter-pill-active" : ""}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="feed-list">
        {ids.map((id) => (
          <LaunchRow key={id} id={id} filter={filter} />
        ))}
      </div>
    </section>
  );
}
