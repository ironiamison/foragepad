"use client";

import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { CONTRACTS, PLATFORM_FEE_LABEL } from "@/lib/chain";
import { vaultAbi, factoryAbi } from "@/lib/abi";

export function BurnCounter() {
  const { data: burnedWei, isLoading: burnLoading } = useReadContract({
    address: CONTRACTS.vault,
    abi: vaultAbi,
    functionName: "totalBurned",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.vault, refetchInterval: 15_000 },
  });

  const { data: launchCount } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "launchCount",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.factory, refetchInterval: 20_000 },
  });

  const burned =
    burnedWei != null
      ? Number(formatEther(burnedWei)).toLocaleString(undefined, { maximumFractionDigits: 0 })
      : null;

  const launches = launchCount != null ? Number(launchCount) : null;

  return (
    <div className="stats-strip stats-strip-furnace">
      <div className="stats-strip-glow" aria-hidden />
      <div className="stat-item">
        <p className="label">$FURNACE burned</p>
        <p className="mono text-lg font-semibold">{burnLoading ? "…" : burned ?? "—"}</p>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <p className="label">Launches</p>
        <p className="mono text-lg font-semibold">{launches ?? "—"}</p>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <p className="label">Protocol fee</p>
        <p className="mono text-lg font-semibold text-[var(--accent)]">{PLATFORM_FEE_LABEL}</p>
      </div>
    </div>
  );
}
