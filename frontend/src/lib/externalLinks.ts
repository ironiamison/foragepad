/**
 * External "trade & track" destinations for a token.
 * Centralized so links are trivial to add/adjust. Availability on any given
 * aggregator/bot depends on it indexing Robinhood Chain (slug: `robinhood`).
 * When the Uniswap V3 pool address is known, pair-based sites (DexScreener,
 * DEXTools, GMGN) link straight to the pool instead of a generic search.
 */
export type ExternalTokenLink = {
  id: string;
  label: string;
  href: string;
};

/**
 * Entry point to DexScreener's "Update token info" flow for a pair. This is where
 * a token owner (verifying with the deployer wallet) uploads the logo + socials.
 * GMGN, basedbot, and DEXTools all mirror DexScreener's token profile, so setting
 * the logo here is what makes the photo appear across every aggregator.
 */
export function dexScreenerProfileUrl(address: string, pool?: string): string {
  const hasPool = !!pool && /^0x[0-9a-fA-F]{40}$/.test(pool);
  return hasPool
    ? `https://dexscreener.com/robinhood/${pool}`
    : `https://dexscreener.com/robinhood/${address}`;
}

export function tokenExternalLinks(address: string, pool?: string): ExternalTokenLink[] {
  const hasPool = !!pool && /^0x[0-9a-fA-F]{40}$/.test(pool);
  return [
    { id: "explorer", label: "Explorer", href: `https://robinhoodchain.blockscout.com/token/${address}` },
    {
      id: "dexscreener",
      label: "DexScreener",
      href: hasPool
        ? `https://dexscreener.com/robinhood/${pool}`
        : `https://dexscreener.com/robinhood/${address}`,
    },
    {
      id: "gmgn",
      label: "GMGN",
      href: `https://gmgn.ai/robinhood/token/${address}`,
    },
    {
      id: "dextools",
      label: "DEXTools",
      href: hasPool
        ? `https://www.dextools.io/app/en/robinhood/pair-explorer/${pool}`
        : `https://www.dextools.io/app/en/search?q=${address}`,
    },
  ];
}
