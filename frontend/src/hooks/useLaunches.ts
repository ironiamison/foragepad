"use client";

import { useMemo } from "react";
import { useReadContract, useReadContracts } from "wagmi";
import { formatEther } from "viem";
import { CONTRACTS } from "@/lib/chain";
import { factoryAbi, curveAbi, erc20Abi } from "@/lib/abi";
import type { LaunchInfo } from "@/components/TrendingWheel";

export type LaunchWithMcap = LaunchInfo & {
  launchId: number;
  mcapEth: number;
  progressPct: number;
  reserveEth: number;
  graduated: boolean;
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
      .filter((l): l is LaunchInfo & { launchId: number } => !!l);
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
    count,
    hasFactory,
    launches: enriched,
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
