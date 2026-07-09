"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CONTRACTS } from "@/lib/chain";
import { lockerAbi, instantLauncherAbi } from "@/lib/abi";

type Props = {
  token: `0x${string}`;
  /** Instant-pool tokens lock their LP in the launcher, not the graduation locker. */
  instant?: boolean;
};

/**
 * The LP is locked forever but keeps earning the Uniswap pool's 1% swap fee.
 * Anyone can trigger a collection; it's split on-chain between the creator and
 * the protocol. Works for both graduated curve tokens (locker) and instant-pool
 * tokens (launcher) — both expose hasPosition/collectForToken.
 */
export function CollectLpFeesPanel({ token, instant = false }: Props) {
  const holder = instant ? CONTRACTS.instantLauncher : CONTRACTS.lpLocker;
  const abi = instant ? instantLauncherAbi : lockerAbi;
  const { isConnected } = useAccount();

  const { data: hasPosition } = useReadContract({
    address: holder,
    abi,
    functionName: "hasPosition",
    args: [token],
    chainId: 4663,
    query: { enabled: !!holder },
  });

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  if (!holder || !hasPosition) return null;

  const busy = isPending || isConfirming;

  return (
    <div className="lp-fees-card">
      <div className="lp-fees-head">
        <span className="lp-fees-icon" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </span>
        <div className="lp-fees-head-text">
          <h3 className="lp-fees-title">Locked LP fees</h3>
          <span className="lp-fees-badge">1% swap fee · anyone can collect</span>
        </div>
      </div>

      <p className="lp-fees-desc">
        Liquidity is locked forever and keeps earning Uniswap swap fees. Trigger a collection to
        split accrued fees between the creator and the protocol on-chain.
      </p>

      <div className="lp-fees-actions">
        <button
          type="button"
          disabled={!isConnected || busy}
          onClick={() =>
            writeContract({
              address: holder,
              abi,
              functionName: "collectForToken",
              args: [token],
              chainId: 4663,
            })
          }
          className="btn btn-primary lp-fees-btn"
        >
          {!isConnected ? "Connect wallet" : busy ? "Collecting…" : "Collect LP fees"}
        </button>
        <span className="lp-fees-hint">You only pay gas — fees go to creator + protocol</span>
      </div>

      {isSuccess && <p className="lp-fees-success">Fees collected and distributed on-chain.</p>}
    </div>
  );
}
