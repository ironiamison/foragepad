"use client";

import { useAccount, useSwitchChain } from "wagmi";
import { robinhoodChain } from "@/lib/chain";

export function ChainGuard() {
  const { chain, isConnected } = useAccount();
  const { switchChain, isPending } = useSwitchChain();

  if (!isConnected || chain?.id === robinhoodChain.id) return null;

  return (
    <div className="chain-guard" role="alert">
      <p>
        Wrong network — switch to <strong>Robinhood Chain (4663)</strong> to trade and launch.
      </p>
      <button
        type="button"
        className="chain-guard-btn"
        disabled={isPending}
        onClick={() => switchChain({ chainId: robinhoodChain.id })}
      >
        {isPending ? "Switching…" : "Switch network"}
      </button>
    </div>
  );
}
