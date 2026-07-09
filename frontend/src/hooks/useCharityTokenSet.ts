"use client";

import { useEffect, useMemo, useState } from "react";
import type { LaunchWithMcap } from "@/hooks/useLaunches";
import { isCharityLaunch } from "@/lib/charity";
import { ipfsToHttp, parseMetadataUri } from "@/lib/metadata";

/**
 * Resolves which launch tokens are charity launches by reading inline/on-chain
 * metadata immediately and fetching IPFS JSON in the background.
 */
export function useCharityTokenSet(launches: LaunchWithMcap[]): Set<string> {
  const key = useMemo(
    () => launches.map((l) => `${l.token}:${l.metadataUri}`).join("|"),
    [launches],
  );
  const [charityTokens, setCharityTokens] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let cancelled = false;

    const sync = new Set<string>();
    const toFetch: LaunchWithMcap[] = [];

    for (const launch of launches) {
      const inline = parseMetadataUri(launch.metadataUri);
      if (isCharityLaunch(inline)) {
        sync.add(launch.token.toLowerCase());
      } else if (
        launch.metadataUri &&
        (launch.metadataUri.startsWith("ipfs://") || launch.metadataUri.startsWith("http"))
      ) {
        toFetch.push(launch);
      }
    }

    setCharityTokens(new Set(sync));

    if (toFetch.length === 0) return;

    (async () => {
      const fetched = new Set(sync);
      await Promise.all(
        toFetch.map(async (launch) => {
          try {
            const url = launch.metadataUri.startsWith("ipfs://")
              ? ipfsToHttp(launch.metadataUri)
              : launch.metadataUri;
            const res = await fetch(url, { cache: "force-cache" });
            if (!res.ok) return;
            const json = (await res.json()) as Record<string, unknown>;
            if (isCharityLaunch(json as Parameters<typeof isCharityLaunch>[0])) {
              fetched.add(launch.token.toLowerCase());
            }
          } catch {
            /* skip unresolved metadata */
          }
        }),
      );
      if (!cancelled) setCharityTokens(new Set(fetched));
    })();

    return () => {
      cancelled = true;
    };
  }, [key, launches]);

  return charityTokens;
}
