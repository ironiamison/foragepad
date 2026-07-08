"use client";

import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import { curveAbi, erc20Abi } from "@/lib/abi";
import { formatUsd, ethToUsd } from "@/lib/market";
import { formatEth } from "@/lib/format";

type Props = {
  curve?: `0x${string}`;
  token?: `0x${string}`;
  symbol: string;
  /** Preview/demo values */
  demo?: {
    mcapUsd: number;
    volUsd: number;
    raisedUsd: number;
    balance?: string;
  };
};

export function TokenStatsGrid({ curve, token, symbol, demo }: Props) {
  const { address } = useAccount();

  const { data: mcapWei } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "getMarketCapEth",
    chainId: 4663,
    query: { enabled: !!curve && !demo },
  });

  const { data: state } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "curveState",
    chainId: 4663,
    query: { enabled: !!curve && !demo },
  });

  const { data: balanceWei } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!token && !!address && !demo },
  });

  const mcapEth = mcapWei != null ? Number(formatEther(mcapWei)) : 0;
  const raisedEth = state ? Number(formatEther(state[0])) : 0;
  const volEth = raisedEth;

  const mcapLabel = demo ? formatUsd(demo.mcapUsd) : mcapEth > 0 ? formatUsd(ethToUsd(mcapEth)) : "—";
  const volLabel = demo ? formatUsd(demo.volUsd) : volEth > 0 ? formatUsd(ethToUsd(volEth)) : "—";
  const raisedLabel = demo ? formatUsd(demo.raisedUsd) : raisedEth > 0 ? formatUsd(ethToUsd(raisedEth)) : "—";
  const balanceLabel = demo
    ? demo.balance ?? "0"
    : balanceWei != null
      ? Number(formatEther(balanceWei)).toLocaleString(undefined, { maximumFractionDigits: 2 })
      : address
        ? "0"
        : "—";

  return (
    <div className="token-stats-grid">
      <div className="token-stat-card">
        <span className="token-stat-label">Market cap</span>
        <span className="token-stat-value">{mcapLabel}</span>
      </div>
      <div className="token-stat-card">
        <span className="token-stat-label">Volume 24h</span>
        <span className="token-stat-value">{volLabel}</span>
        {!demo && volEth > 0 && <span className="token-stat-hint">Curve reserve est.</span>}
      </div>
      <div className="token-stat-card">
        <span className="token-stat-label">Raised</span>
        <span className="token-stat-value">{raisedLabel}</span>
      </div>
      <div className="token-stat-card">
        <span className="token-stat-label">Your balance</span>
        <span className="token-stat-value">
          {balanceLabel}
          {!demo && balanceWei != null && Number(formatEther(balanceWei)) > 0 && (
            <span className="token-stat-unit"> {symbol}</span>
          )}
        </span>
        {demo && <span className="token-stat-hint">Connect wallet on live tokens</span>}
      </div>
    </div>
  );
}
