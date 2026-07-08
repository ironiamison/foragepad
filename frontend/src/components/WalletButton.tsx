"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";

export function WalletButton({ className = "" }: { className?: string }) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <button type="button" onClick={() => disconnect()} className={`btn btn-outline btn-sm mono ${className}`}>
        {address.slice(0, 4)}…{address.slice(-4)}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => connect({ connector: connectors[0] })}
      className={`btn btn-outline btn-sm ${className}`}
    >
      {isPending ? "…" : "Connect"}
    </button>
  );
}
