"use client";

import { useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { curveAbi, splitterAbi } from "@/lib/abi";

type Props = {
  curve: `0x${string}`;
};

/**
 * Lets a verified fee-split recipient (e.g. an X / GitHub handle that linked a wallet)
 * see and claim their accrued share from the token's FeeSplitter.
 * Renders nothing unless the connected wallet has a claimable balance.
 */
export function SplitClaimPanel({ curve }: Props) {
  const { address, isConnected } = useAccount();

  const { data: feeRecipient } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "feeRecipient",
    chainId: 4663,
  });

  const splitter = feeRecipient as `0x${string}` | undefined;

  const { data: claimable, refetch } = useReadContract({
    address: splitter,
    abi: splitterAbi,
    functionName: "balances",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!splitter && !!address, refetchInterval: 15_000 },
  });

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (isSuccess) refetch();
  }, [isSuccess, refetch]);

  if (!isConnected || !splitter) return null;
  if (claimable == null || claimable === BigInt(0)) return null;

  return (
    <div className="glass-card border-orange-500/15 p-6">
      <h3 className="font-display font-bold">Your reward share</h3>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        Routed to your verified handle · claim to your wallet anytime.
      </p>
      <p className="font-mono mt-3 text-3xl font-bold fire-text">
        {Number(formatEther(claimable)).toFixed(6)} ETH
      </p>
      <button
        type="button"
        disabled={isPending || isConfirming}
        onClick={() =>
          writeContract({
            address: splitter,
            abi: splitterAbi,
            functionName: "claim",
            chainId: 4663,
          })
        }
        className="btn-primary mt-4 text-sm"
      >
        {isPending || isConfirming ? "Claiming…" : "Claim my rewards"}
      </button>
    </div>
  );
}
