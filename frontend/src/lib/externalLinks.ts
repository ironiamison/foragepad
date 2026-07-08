/**
 * External "trade & track" destinations for a token.
 * Centralized so links are trivial to add/adjust. Availability on any given
 * aggregator/bot depends on it indexing Robinhood Chain.
 */
export type ExternalTokenLink = {
  id: string;
  label: string;
  href: string;
};

export function tokenExternalLinks(address: string): ExternalTokenLink[] {
  const a = address;
  return [
    { id: "explorer", label: "Explorer", href: `https://robinhoodchain.blockscout.com/token/${a}` },
    { id: "dexscreener", label: "DexScreener", href: `https://dexscreener.com/search?q=${a}` },
    { id: "gmgn", label: "GMGN", href: `https://gmgn.ai/?q=${a}` },
    { id: "dextools", label: "DEXTools", href: `https://www.dextools.io/app/en/search?q=${a}` },
  ];
}
