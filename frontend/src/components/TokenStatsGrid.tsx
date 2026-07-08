"use client";

import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import { curveAbi, erc20Abi, poolAbi } from "@/lib/abi";
import { WETH } from "@/lib/chain";
import { formatUsd, ethToUsd } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";
import type { DexMetrics } from "@/lib/dexscreener";

type Props = {
  curve?: `0x${string}`;
  token?: `0x${string}`;
  symbol: string;
  /** Uniswap V3 pool for instant-launch tokens (no bonding curve). */
  pool?: `0x${string}`;
  instant?: boolean;
  /** Live DexScreener metrics (real volume/liquidity/mcap/change) when the token trades on a DEX. */
  dex?: DexMetrics;
  /** Preview/demo values */
  demo?: {
    mcapUsd: number;
    volUsd: number;
    raisedUsd: number;
    balance?: string;
  };
};

export function TokenStatsGrid({ curve, token, symbol, pool, instant, dex, demo }: Props) {
  const { address } = useAccount();
  const ethUsd = useEthUsd();

  const hasDex = !!dex && (dex.marketCapUsd > 0 || dex.volume24hUsd > 0 || dex.liquidityUsd > 0);

  const { data: mcapWei } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "getMarketCapEth",
    chainId: 4663,
    query: { enabled: !!curve && !instant && !demo },
  });

  const { data: state } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "curveState",
    chainId: 4663,
    query: { enabled: !!curve && !instant && !demo },
  });

  // Instant (Uniswap V3 pool) reads used as a fallback until DexScreener indexes the pool.
  const { data: slot0 } = useReadContract({
    address: pool,
    abi: poolAbi,
    functionName: "slot0",
    chainId: 4663,
    query: { enabled: !!pool && !!instant && !hasDex && !demo, refetchInterval: 20_000 },
  });

  const { data: supplyWei } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "totalSupply",
    chainId: 4663,
    query: { enabled: !!token && !!instant && !hasDex && !demo },
  });

  const { data: poolWethWei } = useReadContract({
    address: WETH,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: pool ? [pool] : undefined,
    chainId: 4663,
    query: { enabled: !!pool && !!instant && !hasDex && !demo, refetchInterval: 20_000 },
  });

  const { data: balanceWei } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!token && !!address && !demo },
  });

  let mcapEth = mcapWei != null ? Number(formatEther(mcapWei)) : 0;
  let raisedEth = state ? Number(formatEther(state[0])) : 0;

  if (instant && !hasDex) {
    const sqrt = slot0 ? Number((slot0 as readonly [bigint, ...unknown[]])[0]) : 0;
    if (sqrt > 0 && supplyWei != null) {
      const price = (sqrt / 2 ** 96) ** 2; // WETH per token (token == token0)
      mcapEth = price * (Number(supplyWei) / 1e18);
    }
    raisedEth = poolWethWei != null ? Number(formatEther(poolWethWei)) : 0;
  }

  // ---- Card values (USD) ----
  const mcapUsd = demo ? demo.mcapUsd : hasDex ? dex!.marketCapUsd : ethToUsd(mcapEth, ethUsd);
  const mcapLabel = mcapUsd > 0 ? formatUsd(mcapUsd) : "—";

  const change = hasDex ? dex!.priceChange24h : null;

  // 2nd card: real 24h volume when on a DEX, else curve/pool liquidity proxy.
  const volCardLabel = hasDex ? "24h volume" : instant ? "Pool liquidity" : "Volume 24h";
  const volCardUsd = hasDex
    ? dex!.volume24hUsd
    : instant
      ? ethToUsd(raisedEth, ethUsd)
      : ethToUsd(raisedEth, ethUsd);
  const volCardValue = volCardUsd > 0 ? formatUsd(volCardUsd) : "—";
  const volCardHint = hasDex
    ? `${dex!.txns24h.toLocaleString()} txns`
    : instant
      ? "Locked in Uniswap V3"
      : raisedEth > 0
        ? "Curve reserve est."
        : undefined;

  // 3rd card: real liquidity when on a DEX, else raised (curve) / network (instant fallback).
  const liqCardLabel = hasDex ? "Liquidity" : instant ? "Network" : "Raised";
  const liqCardValue = hasDex
    ? formatUsd(dex!.liquidityUsd)
    : instant
      ? "Robinhood"
      : raisedEth > 0
        ? formatUsd(ethToUsd(raisedEth, ethUsd))
        : "—";
  const liqCardHint = hasDex ? "Locked in Uniswap V3" : instant ? "Chain 4663 · Uniswap V3" : undefined;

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
        {change != null && (
          <span className="token-stat-hint" style={{ color: change >= 0 ? "#34d399" : "#f87171" }}>
            {change >= 0 ? "+" : ""}
            {change.toFixed(Math.abs(change) >= 100 ? 0 : 1)}% 24h
          </span>
        )}
      </div>
      <div className="token-stat-card">
        <span className="token-stat-label">{volCardLabel}</span>
        <span className="token-stat-value">{volCardValue}</span>
        {!demo && volCardHint && <span className="token-stat-hint">{volCardHint}</span>}
      </div>
      <div className="token-stat-card">
        <span className="token-stat-label">{liqCardLabel}</span>
        <span className="token-stat-value">{demo ? formatUsd(demo.raisedUsd) : liqCardValue}</span>
        {!demo && liqCardHint && <span className="token-stat-hint">{liqCardHint}</span>}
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
