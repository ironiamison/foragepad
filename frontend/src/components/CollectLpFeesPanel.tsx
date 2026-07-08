"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CONTRACTS } from "@/lib/chain";
import { lockerAbi } from "@/lib/abi";

type Props = {
  token: `0x${string}`;
};

/**
 * After graduation the LP is locked forever but keeps earning the Uniswap pool's
 * 1% swap fee. Anyone can trigger a collection; it's split on-chain between the
 * creator and the protocol per the creator's chosen post-grad share.
 */
export function CollectLpFeesPanel({ token }: Props) {
  const locker = CONTRACTS.lpLocker;
  const { isConnected } = useAccount();

  const { data: hasPosition } = useReadContract({
    address: locker,
    abi: lockerAbi,
    functionName: "hasPosition",
    args: [token],
    chainId: 4663,
    query: { enabled: !!locker },
  });

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  if (!locker || !hasPosition) return null;

  return (
    <div className="glass-card border-orange-500/15 p-6">
      <h3 className="font-display font-bold">Locked LP fees</h3>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        This token&apos;s liquidity is locked forever, but it keeps earning the Uniswap pool&apos;s 1% swap fee.
        Collecting splits it between the creator and the protocol — anyone can trigger it.
      </p>
      <button
        type="button"
        disabled={!isConnected || isPending || isConfirming}
        onClick={() =>
          writeContract({
            address: locker,
            abi: lockerAbi,
            functionName: "collectForToken",
            args: [token],
            chainId: 4663,
          })
        }
        className="btn-primary mt-4 text-sm"
      >
        {!isConnected ? "Connect to collect" : isPending || isConfirming ? "Collecting…" : "Collect LP fees"}
      </button>
      {isSuccess && <p className="mt-3 text-xs text-[var(--ember)]">Fees collected and distributed.</p>}
    </div>
  );
}
