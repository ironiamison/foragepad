"use client";

import { useSyncExternalStore } from "react";
import { ETH_USD_FALLBACK, getEthUsdSnapshot, subscribeEthUsd } from "@/lib/market";

/** Reactive ETH/USD price. Updates when refreshEthUsd() lands a new value. */
export function useEthUsd(): number {
  return useSyncExternalStore(subscribeEthUsd, getEthUsdSnapshot, () => ETH_USD_FALLBACK);
}
