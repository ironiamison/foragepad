"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DexMetrics } from "@/lib/dexscreener";

const REFRESH_MS = 30_000;

/**
 * Fetches live DexScreener metrics (price/volume/liquidity/mcap/txns) for a set
 * of token addresses via our /api/dex proxy. Returns a map keyed by lowercased
 * address. Empty for tokens that aren't on a DEX yet.
 */
export function useDexMetrics(tokens: string[]): Record<string, DexMetrics> {
  const [metrics, setMetrics] = useState<Record<string, DexMetrics>>({});

  // Stable, order-independent key so we only refetch when the token set changes.
  const key = useMemo(
    () =>
      Array.from(new Set(tokens.map((t) => t.toLowerCase())))
        .sort()
        .join(","),
    [tokens],
  );

  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    if (!key) {
      setMetrics({});
      return;
    }
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`/api/dex?tokens=${encodeURIComponent(key)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json?.metrics) setMetrics(json.metrics as Record<string, DexMetrics>);
      } catch {
        /* keep last-known metrics on transient failure */
      }
    };

    load();
    const t = window.setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, [key]);

  return metrics;
}
