"use client";

import { useEffect, useState } from "react";
import { parseMetadataUri, ipfsToHttp, type TokenMetadata } from "@/lib/metadata";

export function useMetadata(uri: string): TokenMetadata | null {
  const [meta, setMeta] = useState<TokenMetadata | null>(() => parseMetadataUri(uri));

  useEffect(() => {
    const sync = parseMetadataUri(uri);
    if (sync && (sync.description || sync.banner || sync.twitter || sync.name)) {
      setMeta(sync);
      return;
    }

    if (!uri.startsWith("ipfs://")) {
      setMeta(sync);
      return;
    }

    let cancelled = false;
    const url = ipfsToHttp(uri);

    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        setMeta({
          name: json.name,
          description: json.description,
          image: json.image ? ipfsToHttp(json.image) : undefined,
          banner: json.banner ? ipfsToHttp(json.banner) : undefined,
          twitter: json.twitter,
          telegram: json.telegram,
          discord: json.discord,
          github: json.github,
          gitbook: json.gitbook,
          website: json.website,
          feeShare: Array.isArray(json.feeShare) ? json.feeShare : undefined,
        feeRecipient: typeof json.feeRecipient === "string" ? json.feeRecipient : undefined,
        });
      })
      .catch(() => {
        if (!cancelled) setMeta(sync ?? { image: url });
      });

    return () => {
      cancelled = true;
    };
  }, [uri]);

  return meta;
}
