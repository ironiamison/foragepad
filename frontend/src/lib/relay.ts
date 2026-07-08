/**
 * Thin client for the in-app bridge. Talks to our Relay proxy so the whole
 * bridge happens on Forgepad — get a quote, sign the origin deposit with the
 * user's wallet, then poll to completion. Non-custodial end to end.
 */

export type RelayTx = {
  to: `0x${string}`;
  value?: string;
  data?: `0x${string}`;
  chainId: number;
  from?: string;
};

export type RelayStepItem = {
  status?: string;
  data?: RelayTx;
  check?: { endpoint?: string; method?: string };
};

export type RelayStep = {
  id?: string;
  action?: string;
  kind?: string;
  items?: RelayStepItem[];
};

export type RelayCurrency = {
  amount?: string;
  amountFormatted?: string;
  amountUsd?: string;
  currency?: { symbol?: string };
};

export type RelayQuote = {
  steps?: RelayStep[];
  details?: {
    currencyIn?: RelayCurrency;
    currencyOut?: RelayCurrency;
    timeEstimate?: number;
    totalImpact?: { usd?: string; percent?: string };
  };
};

export type QuoteParams = {
  originChainId: number;
  destinationChainId: number;
  amountWei: string;
  user: string;
  recipient?: string;
};

export async function requestBridgeQuote(params: QuoteParams): Promise<RelayQuote> {
  const res = await fetch("/api/bridge/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Could not get a bridge quote.");
  return data as RelayQuote;
}

export type BridgeStatus = {
  status?: string; // "waiting" | "pending" | "success" | "failure" | "refund"
  txHashes?: string[];
  destinationTxHash?: string;
};

export async function getBridgeStatus(requestId: string): Promise<BridgeStatus> {
  const res = await fetch(`/api/bridge/status?requestId=${encodeURIComponent(requestId)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Could not read bridge status.");
  return data as BridgeStatus;
}

/** Pull the requestId Relay assigns from a step item's status-check endpoint. */
export function extractRequestId(item: RelayStepItem): string | null {
  const endpoint = item.check?.endpoint;
  if (!endpoint) return null;
  const match = endpoint.match(/requestId=([^&]+)/);
  return match ? decodeURIComponent(match[1]!) : null;
}
