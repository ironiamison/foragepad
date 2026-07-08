"use client";

import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { useLaunches } from "@/hooks/useLaunches";
import { isPreviewMode } from "@/lib/appMode";
import { CONTRACTS } from "@/lib/chain";
import { vaultAbi } from "@/lib/abi";
import { DEMO_LAUNCHES } from "@/lib/demo";
import { demoAggregates, formatUsd, platformAggregates } from "@/lib/market";
type Stat = { label: string; value: string; sub?: string; icon: React.ReactNode };

export function PlatformStats() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);

  const { data: burnedWei } = useReadContract({
    address: CONTRACTS.vault,
    abi: vaultAbi,
    functionName: "totalBurned",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.vault, refetchInterval: 15_000 },
  });

  const burned =
    burnedWei != null
      ? Number(formatEther(burnedWei)).toLocaleString(undefined, { maximumFractionDigits: 0 })
      : null;

  const demo = demoAggregates(DEMO_LAUNCHES);
  const live = platformAggregates(launches);

  const stats: Stat[] = preview
    ? [
        {
          label: "Tokens launched",
          value: String(DEMO_LAUNCHES.length),
          sub: "Sample data",
          icon: <StatIcon src="/assets/stat-launches.png" alt="" />,
        },
        {
          label: "24h volume",
          value: formatUsd(demo.volumeUsd),
          sub: "Sample data",
          icon: <StatIcon src="/assets/stat-volume.png" alt="" />,
        },
        {
          label: "Highest MCap",
          value: formatUsd(demo.highestMcapUsd),
          sub: "All time",
          icon: <StatIcon src="/assets/stat-mcap.png" alt="" />,
        },
        {
          label: "Holders",
          value: demo.holders.toLocaleString(),
          sub: "Sample estimate",
          icon: <StatIcon src="/assets/stat-holders.png" alt="" />,
        },
      ]
      : [
        {
          label: "Tokens launched",
          value: String(count),
          sub: live.dexLive > 0 ? `${live.dexLive} live on DEX` : undefined,
          icon: <StatIcon src="/assets/stat-launches.png" alt="" />,
        },
        {
          label: "24h volume",
          value: live.volume24hUsd > 0 ? formatUsd(live.volume24hUsd) : "—",
          sub: live.volume24hUsd > 0 ? `${live.txns24h.toLocaleString()} txns · 24h` : "No DEX trades yet",
          icon: <StatIcon src="/assets/stat-volume.png" alt="" />,
        },
        {
          label: "Highest MCap",
          value: live.highestMcapUsd > 0 ? formatUsd(live.highestMcapUsd) : "—",
          sub: "All time",
          icon: <StatIcon src="/assets/stat-mcap.png" alt="" />,
        },
        {
          label: "$FURNACE burned",
          value: burned ?? "—",
          icon: <StatIcon src="/assets/stat-burn.png" alt="" />,
        },
      ];

  return (
    <div className="platform-stats">
      {preview && <span className="platform-stats-preview">Metrics appear after deploy</span>}
      <div className="platform-stats-grid">
        {stats.map((s) => (
          <div key={s.label} className="platform-stat">
            <span className="platform-stat-icon">{s.icon}</span>
            <div>
              <p className="platform-stat-value">{s.value}</p>
              <p className="platform-stat-label">{s.label}</p>
              {s.sub && <p className="platform-stat-sub">{s.sub}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatIcon({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="platform-stat-icon-img" />;
}
