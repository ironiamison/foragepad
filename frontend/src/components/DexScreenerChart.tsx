"use client";

import { DEX_CHAIN_SLUG } from "@/lib/dexscreener";

type Props = {
  /** Uniswap V3 pair (pool) address. */
  pair?: string;
  symbol?: string;
};

/**
 * Live candlestick chart embedded from DexScreener. Any token trading on a
 * Uniswap V3 pool (instant launches + graduated curves) is indexed there, so
 * this shows real price/volume history without us running our own indexer.
 */
export function DexScreenerChart({ pair, symbol }: Props) {
  if (!pair) {
    return (
      <div className="token-chart-embed token-chart-embed-empty">
        <p className="text-muted">Chart indexing… it appears within a minute of the first trade.</p>
      </div>
    );
  }

  const src =
    `https://dexscreener.com/${DEX_CHAIN_SLUG}/${pair}` +
    `?embed=1&theme=dark&chartTheme=dark&trades=0&info=0&tabs=0&chartType=usd&interval=15`;

  return (
    <div className="token-chart-embed">
      <iframe
        src={src}
        title={symbol ? `${symbol} price chart` : "Price chart"}
        loading="lazy"
        allow="clipboard-write"
      />
    </div>
  );
}
