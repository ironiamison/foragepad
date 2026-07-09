"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAccount } from "wagmi";
import { formatEther } from "viem";
import { useReadContract } from "wagmi";
import { DEMO_FORGE_EVENTS, type ForgeEvent } from "@/lib/demo";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { useRecentTrades } from "@/hooks/useRecentTrades";
import { useEthUsd } from "@/hooks/useEthUsd";
import { ethToUsd, formatUsd } from "@/lib/market";
import { timeAgo, shortAddress, formatEth } from "@/lib/format";
import { CONTRACTS } from "@/lib/chain";
import { vaultAbi } from "@/lib/abi";
import { IconFire } from "@/components/icons";

function EventIcon({ kind }: { kind: ForgeEvent["kind"] }) {
  const cls = "forge-event-icon";
  if (kind === "launch") {
    return (
      <span className={cls} aria-hidden>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4.5 16.5c4-7 11-10.5 15.5-6.5-1.5 5-6 8.5-11 9.5" />
          <path d="M12 15l3-3" />
        </svg>
      </span>
    );
  }
  if (kind === "buy") {
    return (
      <span className={cls} aria-hidden style={{ color: "#34d399" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </svg>
      </span>
    );
  }
  if (kind === "sell") {
    return (
      <span className={cls} aria-hidden style={{ color: "#f87171" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14" />
          <path d="M19 12l-7 7-7-7" />
        </svg>
      </span>
    );
  }
  if (kind === "graduate") {
    return (
      <span className={cls} aria-hidden>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 10l-10-6L2 10l10 6 10-6z" />
          <path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />
        </svg>
      </span>
    );
  }
  if (kind === "burn") return <IconFire size={14} className={cls} />;
  return (
    <span className={cls} aria-hidden>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.5-6 8-6s8 2 8 6" />
      </svg>
    </span>
  );
}

export function LiveForgePanel() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);
  const { address, isConnected } = useAccount();
  const ethUsd = useEthUsd();
  const trades = useRecentTrades(launches);

  const { data: burnedWei } = useReadContract({
    address: CONTRACTS.vault,
    abi: vaultAbi,
    functionName: "totalBurned",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.vault, refetchInterval: 15_000 },
  });

  const liveEvents = useMemo((): ForgeEvent[] => {
    // Unified timeline: launches, graduations, and every real swap, sorted by time.
    const timeline: (ForgeEvent & { _ts: number })[] = [];

    launches.forEach((l) => {
      const created = Number(l.createdAt);
      timeline.push({
        id: `launch-${l.token}`,
        kind: "launch",
        title: "New Launch",
        detail: `$${l.symbol}`,
        ago: timeAgo(l.createdAt),
        _ts: created,
      });
      if (l.isInstant) {
        timeline.push({
          id: `live-${l.token}`,
          kind: "graduate",
          title: "Live on Uniswap V3",
          detail: `$${l.symbol}`,
          ago: timeAgo(l.createdAt),
          _ts: created + 1,
        });
      } else if (l.graduated) {
        timeline.push({
          id: `grad-${l.token}`,
          kind: "graduate",
          title: "Token Graduated",
          detail: `$${l.symbol}`,
          ago: timeAgo(l.createdAt),
          _ts: created + 1,
        });
      }
    });

    trades.forEach((t) => {
      const usd = ethUsd > 0 ? formatUsd(ethToUsd(t.eth, ethUsd)) : `${formatEth(t.eth)} ETH`;
      timeline.push({
        id: `trade-${t.id}`,
        kind: t.side,
        title: t.side === "buy" ? "Buy" : "Sell",
        detail: `$${t.symbol} · ${usd}`,
        ago: timeAgo(t.ts),
        _ts: t.ts,
      });
    });

    if (burnedWei != null && Number(burnedWei) > 0) {
      timeline.push({
        id: "burn",
        kind: "burn",
        title: "FURNACE Burn",
        detail: `${Number(formatEther(burnedWei)).toLocaleString(undefined, { maximumFractionDigits: 0 })} $FURNACE`,
        ago: "live",
        _ts: Math.floor(Date.now() / 1000),
      });
    }
    if (isConnected && address) {
      timeline.push({
        id: "wallet",
        kind: "wallet",
        title: "Wallet Connected",
        detail: shortAddress(address),
        ago: "now",
        _ts: Math.floor(Date.now() / 1000) + 1,
      });
    }

    return timeline
      .sort((a, b) => b._ts - a._ts)
      .slice(0, 7)
      .map(({ _ts, ...e }) => {
        void _ts;
        return e;
      });
  }, [launches, trades, ethUsd, burnedWei, isConnected, address]);

  const events = preview
    ? DEMO_FORGE_EVENTS
    : liveEvents.length > 0
      ? liveEvents
      : [
          {
            id: "empty",
            kind: "launch" as const,
            title: "Awaiting activity",
            detail: "Launch the first token",
            ago: "—",
          },
        ];

  return (
    <aside className="live-forge-panel">
      <div className="live-forge-head">
        <h2 className="live-forge-title">
          <span className="live-forge-dot" aria-hidden />
          Live forge
        </h2>
        <Link href="/pulse" className="live-forge-viewall">
          Open pulse
        </Link>
      </div>
      {preview && <p className="live-forge-sample">Sample activity</p>}
      <ul className="live-forge-list">
        {events.map((e) => (
          <li key={e.id} className="live-forge-item">
            <EventIcon kind={e.kind} />
            <div className="live-forge-item-body">
              <span className="live-forge-item-title">{e.title}</span>
              <span className="live-forge-item-detail">{e.detail}</span>
            </div>
            <span className="live-forge-item-ago">{e.ago}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
