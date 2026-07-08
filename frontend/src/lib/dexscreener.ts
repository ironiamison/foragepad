/**
 * DexScreener metrics for Robinhood Chain tokens. Any token that trades on a
 * Uniswap V3 pool (instant-pool launches + graduated curve tokens) is indexed
 * by DexScreener, so this is our source of truth for real price / volume /
 * liquidity / txns. Bonding-curve-phase tokens are not on a DEX yet and fall
 * back to on-chain curve reads.
 */

export const DEX_CHAIN_SLUG = "robinhood";

export type DexMetrics = {
  priceUsd: number;
  volume24hUsd: number;
  liquidityUsd: number;
  marketCapUsd: number;
  priceChange24h: number;
  txns24h: number;
  pairAddress: string;
  imageUrl?: string;
};

type DexPair = {
  chainId?: string;
  pairAddress?: string;
  baseToken?: { address?: string };
  priceUsd?: string;
  volume?: { h24?: number };
  liquidity?: { usd?: number };
  marketCap?: number;
  fdv?: number;
  priceChange?: { h24?: number };
  txns?: { h24?: { buys?: number; sells?: number } };
  info?: { imageUrl?: string };
};

/** Fold a raw DexScreener pairs array into best-pair-per-token metrics. */
export function foldPairs(pairs: DexPair[]): Record<string, DexMetrics> {
  const out: Record<string, DexMetrics> = {};
  const bestLiq: Record<string, number> = {};

  for (const p of pairs) {
    if ((p.chainId ?? "").toLowerCase() !== DEX_CHAIN_SLUG) continue;
    const addr = p.baseToken?.address?.toLowerCase();
    if (!addr) continue;
    const liq = Number(p.liquidity?.usd ?? 0);
    // Keep the deepest pool per token so metrics reflect the primary market.
    if (out[addr] && liq <= (bestLiq[addr] ?? 0)) continue;
    bestLiq[addr] = liq;

    const txns = p.txns?.h24;
    out[addr] = {
      priceUsd: Number(p.priceUsd ?? 0),
      volume24hUsd: Number(p.volume?.h24 ?? 0),
      liquidityUsd: liq,
      marketCapUsd: Number(p.marketCap ?? p.fdv ?? 0),
      priceChange24h: Number(p.priceChange?.h24 ?? 0),
      txns24h: Number(txns?.buys ?? 0) + Number(txns?.sells ?? 0),
      pairAddress: p.pairAddress ?? "",
      imageUrl: p.info?.imageUrl,
    };
  }

  return out;
}
