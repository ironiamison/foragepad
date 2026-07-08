"use client";

import { useMemo } from "react";
import { useReadContract, useReadContracts } from "wagmi";
import { formatEther } from "viem";
import { CONTRACTS, WETH } from "@/lib/chain";
import { factoryAbi, curveAbi, erc20Abi, instantLauncherAbi, poolAbi } from "@/lib/abi";
import { isHiddenToken } from "@/lib/hiddenTokens";
import { useDexMetrics } from "@/hooks/useDexMetrics";
import type { DexMetrics } from "@/lib/dexscreener";
import type { LaunchInfo } from "@/components/TrendingWheel";

export type LaunchWithMcap = LaunchInfo & {
  launchId: number;
  mcapEth: number;
  progressPct: number;
  reserveEth: number;
  graduated: boolean;
  /** True for tokens launched straight into a Uniswap V3 pool (no bonding curve). */
  isInstant?: boolean;
  /** The Uniswap V3 pool address for instant-pool launches. */
  pool?: `0x${string}`;
  /** Live DexScreener metrics (real volume/liquidity/txns), when the token trades on a DEX. */
  dex?: DexMetrics;
};

export function useLaunchCount() {
  const { data, isLoading, refetch } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "launchCount",
    chainId: 4663,
    query: { enabled: !!CONTRACTS.factory, refetchInterval: 20_000 },
  });

  const count = data != null ? Number(data) : 0;
  return { count, isLoading, refetch, hasFactory: !!CONTRACTS.factory };
}

type InstantLaunchTuple = {
  token: `0x${string}`;
  pool: `0x${string}`;
  creator: `0x${string}`;
  metadataUri: string;
  tokenId: bigint;
  createdAt: bigint;
};

/** Reads the instant-pool launcher registry and prices each pool from its slot0. */
export function useInstantLaunches(): LaunchWithMcap[] {
  const launcher = CONTRACTS.instantLauncher;

  const { data: countData } = useReadContract({
    address: launcher,
    abi: instantLauncherAbi,
    functionName: "launchCount",
    chainId: 4663,
    query: { enabled: !!launcher, refetchInterval: 20_000 },
  });

  const count = countData != null ? Number(countData) : 0;
  const ids = useMemo(() => Array.from({ length: count }, (_, i) => count - 1 - i), [count]);

  const launchReads = useReadContracts({
    contracts: ids.map((id) => ({
      address: launcher!,
      abi: instantLauncherAbi,
      functionName: "getLaunch" as const,
      args: [BigInt(id)] as const,
      chainId: 4663 as const,
    })),
    query: { enabled: !!launcher && ids.length > 0 },
  });

  const base = useMemo(() => {
    if (!launchReads.data) return [];
    return launchReads.data
      .map((r, i) => {
        const l = r.result as InstantLaunchTuple | undefined;
        if (!l) return null;
        return { ...l, launchId: ids[i]! };
      })
      .filter((l): l is InstantLaunchTuple & { launchId: number } => !!l && !isHiddenToken(l.token));
  }, [launchReads.data, ids]);

  const nameReads = useReadContracts({
    contracts: base.map((l) => ({ address: l.token, abi: erc20Abi, functionName: "name" as const, chainId: 4663 as const })),
    query: { enabled: base.length > 0 },
  });
  const symbolReads = useReadContracts({
    contracts: base.map((l) => ({ address: l.token, abi: erc20Abi, functionName: "symbol" as const, chainId: 4663 as const })),
    query: { enabled: base.length > 0 },
  });
  const supplyReads = useReadContracts({
    contracts: base.map((l) => ({ address: l.token, abi: erc20Abi, functionName: "totalSupply" as const, chainId: 4663 as const })),
    query: { enabled: base.length > 0 },
  });
  const slot0Reads = useReadContracts({
    contracts: base.map((l) => ({ address: l.pool, abi: poolAbi, functionName: "slot0" as const, chainId: 4663 as const })),
    query: { enabled: base.length > 0, refetchInterval: 20_000 },
  });
  const wethReads = useReadContracts({
    contracts: base.map((l) => ({ address: WETH, abi: erc20Abi, functionName: "balanceOf" as const, args: [l.pool] as const, chainId: 4663 as const })),
    query: { enabled: base.length > 0, refetchInterval: 20_000 },
  });

  return useMemo((): LaunchWithMcap[] => {
    return base.map((l, i) => {
      const name = (nameReads.data?.[i]?.result as string | undefined) ?? "";
      const symbol = (symbolReads.data?.[i]?.result as string | undefined) ?? "";
      const supplyWei = supplyReads.data?.[i]?.result as bigint | undefined;
      const slot0 = slot0Reads.data?.[i]?.result as readonly [bigint, number, number, number, number, number, boolean] | undefined;
      const wethWei = wethReads.data?.[i]?.result as bigint | undefined;

      // token == token0, WETH == token1 ⇒ price(WETH per token) = (sqrtPriceX96 / 2^96)^2
      let mcapEth = 0;
      if (slot0 && supplyWei != null) {
        const price = (Number(slot0[0]) / 2 ** 96) ** 2;
        mcapEth = price * (Number(supplyWei) / 1e18);
      }

      return {
        token: l.token,
        curve: l.pool, // no curve; pool address stands in for downstream keys
        creator: l.creator,
        name,
        symbol,
        metadataUri: l.metadataUri,
        profile: 3,
        createdAt: l.createdAt,
        launchId: l.launchId,
        mcapEth,
        progressPct: 100,
        reserveEth: wethWei != null ? Number(formatEther(wethWei)) : 0,
        graduated: true,
        isInstant: true,
        pool: l.pool,
      };
    });
  }, [base, nameReads.data, symbolReads.data, supplyReads.data, slot0Reads.data, wethReads.data]);
}

export function useLaunches() {
  const { count, isLoading: countLoading, hasFactory } = useLaunchCount();

  const ids = useMemo(
    () => Array.from({ length: count }, (_, i) => count - 1 - i),
    [count],
  );

  const launchReads = useReadContracts({
    contracts: ids.map((id) => ({
      address: CONTRACTS.factory!,
      abi: factoryAbi,
      functionName: "getLaunch" as const,
      args: [BigInt(id)] as const,
      chainId: 4663 as const,
    })),
    query: { enabled: hasFactory && ids.length > 0 },
  });

  const launches = useMemo(() => {
    if (!launchReads.data) return [];
    return launchReads.data
      .map((r, i) => {
        const launch = r.result as Omit<LaunchInfo, "name" | "symbol"> | undefined;
        if (!launch) return null;
        return { ...launch, name: "", symbol: "", launchId: ids[i]! };
      })
      .filter((l): l is LaunchInfo & { launchId: number } => !!l && !isHiddenToken(l.token));
  }, [launchReads.data, ids]);

  const nameReads = useReadContracts({
    contracts: launches.map((l) => ({
      address: l.token,
      abi: erc20Abi,
      functionName: "name" as const,
      chainId: 4663 as const,
    })),
    query: { enabled: launches.length > 0 },
  });

  const symbolReads = useReadContracts({
    contracts: launches.map((l) => ({
      address: l.token,
      abi: erc20Abi,
      functionName: "symbol" as const,
      chainId: 4663 as const,
    })),
    query: { enabled: launches.length > 0 },
  });

  const mcapReads = useReadContracts({
    contracts: launches.map((l) => ({
      address: l.curve,
      abi: curveAbi,
      functionName: "getMarketCapEth" as const,
      chainId: 4663 as const,
    })),
    query: { enabled: launches.length > 0 },
  });

  const progressReads = useReadContracts({
    contracts: launches.map((l) => ({
      address: l.curve,
      abi: curveAbi,
      functionName: "graduationProgressBps" as const,
      chainId: 4663 as const,
    })),
    query: { enabled: launches.length > 0 },
  });

  const stateReads = useReadContracts({
    contracts: launches.map((l) => ({
      address: l.curve,
      abi: curveAbi,
      functionName: "curveState" as const,
      chainId: 4663 as const,
    })),
    query: { enabled: launches.length > 0 },
  });

  const enriched = useMemo((): LaunchWithMcap[] => {
    return launches.map((launch, i) => {
      const name = nameReads.data?.[i]?.result as string | undefined;
      const symbol = symbolReads.data?.[i]?.result as string | undefined;
      const mcapWei = mcapReads.data?.[i]?.result;
      const progressBps = progressReads.data?.[i]?.result;
      const state = stateReads.data?.[i]?.result as readonly [bigint, bigint, bigint, boolean, `0x${string}`, `0x${string}`] | undefined;
      return {
        ...launch,
        name: name ?? launch.name,
        symbol: symbol ?? launch.symbol,
        mcapEth: mcapWei != null ? Number(formatEther(mcapWei as bigint)) : 0,
        progressPct: progressBps != null ? Number(progressBps) / 100 : 0,
        reserveEth: state ? Number(formatEther(state[0])) : 0,
        graduated: state?.[3] ?? false,
      };
    });
  }, [launches, nameReads.data, symbolReads.data, mcapReads.data, progressReads.data, stateReads.data]);

  const instant = useInstantLaunches();

  const combined = useMemo(
    () => [...enriched, ...instant].sort((a, b) => Number(b.createdAt) - Number(a.createdAt)),
    [enriched, instant],
  );

  // Enrich DEX-traded tokens (instant pools + graduated curves) with real
  // DexScreener metrics. Pre-graduation curve tokens simply won't have an entry.
  const dexTokens = useMemo(
    () => combined.filter((l) => l.isInstant || l.graduated).map((l) => l.token),
    [combined],
  );
  const dexMetrics = useDexMetrics(dexTokens);

  const merged = useMemo(
    () =>
      combined.map((l) => {
        const dex = dexMetrics[l.token.toLowerCase()];
        return dex ? { ...l, dex } : l;
      }),
    [combined, dexMetrics],
  );

  const isLoading =
    countLoading ||
    (hasFactory &&
      count > 0 &&
      (launchReads.isLoading ||
        nameReads.isLoading ||
        symbolReads.isLoading ||
        mcapReads.isLoading ||
        stateReads.isLoading));

  return {
    count: merged.length,
    hasFactory: hasFactory || !!CONTRACTS.instantLauncher,
    launches: merged,
    isLoading,
  };
}

export function searchLaunches(launches: LaunchWithMcap[], query: string): LaunchWithMcap | null {
  const q = query.trim().toLowerCase().replace(/^\$/, "");
  if (!q) return null;
  return (
    launches.find(
      (l) =>
        l.symbol.toLowerCase() === q ||
        l.symbol.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        l.token.toLowerCase() === q,
    ) ?? null
  );
}
