/**
 * Relay deep-link helpers for moving ETH in and out of Robinhood Chain.
 *
 * Bridging is routed by Relay (https://relay.link) — an intents-based bridge
 * that settles in seconds and is fully non-custodial. We build prefilled deep
 * links to the Relay app so the user connects and signs on Relay directly;
 * Furnace never touches their funds.
 *
 * The destination chain is encoded in the URL path slug (relay.link/bridge/<slug>);
 * everything else is a query param. Verified against Relay's /chains API:
 *   Robinhood Chain → id 4663, slug "robinhood"
 *   Solana          → id 792703809, native mint "11111…1"
 */

export const NATIVE_EVM = "0x0000000000000000000000000000000000000000";
export const NATIVE_SOL = "11111111111111111111111111111111";

export const ROBINHOOD_SLUG = "robinhood";
export const ROBINHOOD_CHAIN_ID = 4663;

export type BridgeChain = {
  id: number;
  slug: string;
  label: string;
  currency: string;
};

/** EVM chains you can move ETH to/from, both directions. */
export const EVM_CHAINS: BridgeChain[] = [
  { id: 1, slug: "ethereum", label: "Ethereum", currency: NATIVE_EVM },
  { id: 8453, slug: "base", label: "Base", currency: NATIVE_EVM },
  { id: 42161, slug: "arbitrum", label: "Arbitrum", currency: NATIVE_EVM },
  { id: 10, slug: "optimism", label: "Optimism", currency: NATIVE_EVM },
];

export const SOLANA_CHAIN: BridgeChain = {
  id: 792703809,
  slug: "solana",
  label: "Solana",
  currency: NATIVE_SOL,
};

type BuildArgs = {
  toSlug: string;
  fromChainId: number;
  fromCurrency: string;
  toCurrency: string;
  toAddress?: string;
  amount?: string;
};

function build({ toSlug, fromChainId, fromCurrency, toCurrency, toAddress, amount }: BuildArgs): string {
  const url = new URL(`https://relay.link/bridge/${toSlug}`);
  url.searchParams.set("fromChainId", String(fromChainId));
  url.searchParams.set("fromCurrency", fromCurrency);
  url.searchParams.set("toCurrency", toCurrency);
  url.searchParams.set("tradeType", "EXACT_INPUT");
  if (toAddress) url.searchParams.set("toAddress", toAddress);
  if (amount && Number(amount) > 0) url.searchParams.set("amount", amount);
  return url.toString();
}

/** Bring ETH onto Robinhood Chain from an EVM chain (or SOL from Solana). */
export function bridgeInUrl(source: BridgeChain, toAddress?: string, amount?: string): string {
  return build({
    toSlug: ROBINHOOD_SLUG,
    fromChainId: source.id,
    fromCurrency: source.currency,
    toCurrency: NATIVE_EVM,
    toAddress,
    amount,
  });
}

/** Move ETH off Robinhood Chain back to an EVM chain. */
export function bridgeOutUrl(dest: BridgeChain, toAddress?: string, amount?: string): string {
  return build({
    toSlug: dest.slug,
    fromChainId: ROBINHOOD_CHAIN_ID,
    fromCurrency: NATIVE_EVM,
    toCurrency: dest.currency,
    toAddress,
    amount,
  });
}
