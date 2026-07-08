"use client";

import { useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { curveAbi } from "@/lib/abi";

type Props = {
  curve: `0x${string}`;
};

export function CreatorFeesPanel({ curve }: Props) {
  const { address, isConnected } = useAccount();
  const { data: feeRecipient } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "feeRecipient",
    chainId: 4663,
  });
  const { data: creator } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "creator",
    chainId: 4663,
  });
  const isAllowed =
    isConnected &&
    ((feeRecipient && address?.toLowerCase() === feeRecipient.toLowerCase()) ||
      (creator && address?.toLowerCase() === creator.toLowerCase()));

  const { data: accrued, refetch } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "creatorFeesAccrued",
    chainId: 4663,
    query: { refetchInterval: 15_000 },
  });

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (isSuccess) refetch();
  }, [isSuccess, refetch]);

  if (!isAllowed) return null;

  return (
    <div className="glass-card border-orange-500/15 p-6">
      <h3 className="font-display font-bold">Creator fees</h3>
      <p className="font-mono mt-2 text-3xl font-bold fire-text">
        {accrued != null ? Number(formatEther(accrued)).toFixed(6) : "0"} ETH
      </p>
      <button
        type="button"
        disabled={!accrued || accrued === BigInt(0) || isPending || isConfirming}
        onClick={() =>
          writeContract({
            address: curve,
            abi: curveAbi,
            functionName: "claimCreatorFees",
            chainId: 4663,
          })
        }
        className="btn-primary mt-4 text-sm"
      >
        {isPending || isConfirming ? "Claiming…" : "Claim fees"}
      </button>
    </div>
  );
}
