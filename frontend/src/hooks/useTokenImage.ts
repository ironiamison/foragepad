"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * Resolves the first image URL that actually loads from an ordered list of
 * candidates (e.g. IPFS metadata image, then DexScreener CDN image). Returns
 * null when none load, so callers can fall back to a generated avatar. This
 * guarantees a broken/slow gateway never leaves a dead <img> on screen.
 */
export function useResolvedImage(...urls: (string | null | undefined)[]): string | null {
  const key = urls.filter(Boolean).join("|");
  const candidates = useMemo(
    () => Array.from(new Set(urls.filter((u): u is string => !!u))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  const [resolved, setResolved] = useState<string | null>(null);

  useEffect(() => {
    if (candidates.length === 0) {
      setResolved(null);
      return;
    }
    if (typeof window === "undefined") return;

    let cancelled = false;
    let i = 0;

    const tryNext = () => {
      if (cancelled) return;
      if (i >= candidates.length) {
        setResolved(null);
        return;
      }
      const url = candidates[i++]!;
      const img = new window.Image();
      img.onload = () => {
        if (!cancelled) setResolved(url);
      };
      img.onerror = () => {
        if (!cancelled) tryNext();
      };
      img.src = url;
    };

    tryNext();
    return () => {
      cancelled = true;
    };
  }, [candidates]);

  return resolved;
}
