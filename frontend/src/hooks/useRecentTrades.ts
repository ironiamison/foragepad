"use client";

import { useMemo } from "react";
import { usePublicClient } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { parseAbiItem } from "viem";
import { WETH } from "@/lib/chain";
import type { LaunchWithMcap } from "@/hooks/useLaunches";

export type Trade = {
  id: string;
  token: `0x${string}`;
  symbol: string;
  side: "buy" | "sell";
  /** WETH size of the swap (native ETH terms). */
  eth: number;
  trader: `0x${string}`;
  blockNumber: bigint;
  /** Unix seconds, estimated from block cadence. */
  ts: number;
};

const SWAP_EVENT = parseAbiItem(
  "event Swap(address indexed sender, address indexed recipient, int256 amount0, int256 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick)",
);
const LOOKBACK_BLOCKS = BigInt(50_000);
const SMALL_LOOKBACK = BigInt(4_500);
const ZERO = BigInt(0);

type PoolMeta = { token: `0x${string}`; symbol: string; wethIsToken0: boolean };

/**
 * Streams real buy/sell swaps for every DEX-traded token by decoding Uniswap V3
 * `Swap` events from each pool. Pool ordering is resolved per token so the WETH
 * leg is identified correctly (positive WETH delta into the pool = buy).
 */
export function useRecentTrades(launches: LaunchWithMcap[], limit = 24): Trade[] {
  const client = usePublicClient({ chainId: 4663 });

  const pools = useMemo(() => {
    const m = new Map<string, PoolMeta>();
    for (const l of launches) {
      const pool = (l.pool ?? l.dex?.pairAddress) as `0x${string}` | undefined;
      if (!pool || !/^0x[0-9a-fA-F]{40}$/.test(pool)) continue;
      m.set(pool.toLowerCase(), {
        token: l.token,
        symbol: l.symbol,
        wethIsToken0: l.token.toLowerCase() > WETH.toLowerCase(),
      });
    }
    return m;
  }, [launches]);

  const poolKey = useMemo(() => Array.from(pools.keys()).sort().join(","), [pools]);

  const { data } = useQuery({
    queryKey: ["recent-trades", poolKey],
    enabled: !!client && pools.size > 0,
    refetchInterval: 15_000,
    staleTime: 10_000,
    queryFn: async (): Promise<Trade[]> => {
      if (!client) return [];
      const addresses = Array.from(pools.keys()) as `0x${string}`[];
      const latest = await client.getBlockNumber();

      const fetchLogs = async (span: bigint) => {
        const fromBlock = latest > span ? latest - span : ZERO;
        return client.getLogs({
          address: addresses,
          event: SWAP_EVENT,
          fromBlock,
          toBlock: latest,
        });
      };

      let logs;
      try {
        logs = await fetchLogs(LOOKBACK_BLOCKS);
      } catch {
        try {
          logs = await fetchLogs(SMALL_LOOKBACK);
        } catch {
          return [];
        }
      }
      if (logs.length === 0) return [];

      // Estimate timestamps from block cadence instead of fetching every block.
      let latestTs = Math.floor(Date.now() / 1000);
      let blockTime = 2; // sensible default for RH chain
      try {
        const head = await client.getBlock({ blockNumber: latest });
        latestTs = Number(head.timestamp);
        const refN = latest > BigInt(2000) ? latest - BigInt(2000) : ZERO;
        if (refN !== latest) {
          const ref = await client.getBlock({ blockNumber: refN });
          const dt = latestTs - Number(ref.timestamp);
          const db = Number(latest - refN);
          if (dt > 0 && db > 0) blockTime = dt / db;
        }
      } catch {
        /* keep defaults */
      }

      const trades: Trade[] = [];
      for (const log of logs) {
        const meta = pools.get(log.address.toLowerCase());
        if (!meta) continue;
        const args = log.args as {
          amount0?: bigint;
          amount1?: bigint;
          recipient?: `0x${string}`;
        };
        if (args.amount0 == null || args.amount1 == null) continue;
        const wethDelta = meta.wethIsToken0 ? args.amount0 : args.amount1;
        const side: "buy" | "sell" = wethDelta > ZERO ? "buy" : "sell";
        const eth = Math.abs(Number(wethDelta)) / 1e18;
        const bn = log.blockNumber ?? latest;
        const ts = Math.max(0, latestTs - Number(latest - bn) * blockTime);
        trades.push({
          id: `${log.transactionHash}-${log.logIndex}`,
          token: meta.token,
          symbol: meta.symbol,
          side,
          eth,
          trader: (args.recipient ?? "0x0000000000000000000000000000000000000000") as `0x${string}`,
          blockNumber: bn,
          ts: Math.round(ts),
        });
      }

      trades.sort((a, b) => Number(b.blockNumber - a.blockNumber));
      return trades.slice(0, limit);
    },
  });

  return data ?? [];
}
