"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { curveAbi } from "@/lib/abi";
import { WETH } from "@/lib/chain";

type Props = {
  curve: `0x${string}`;
  token: `0x${string}`;
};

export function MigratePanel({ curve, token }: Props) {
  const { data: graduated } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "graduated",
    chainId: 4663,
  });

  const { data: migrated } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "migrated",
    chainId: 4663,
  });

  const { data: v3Pool } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "v3Pool",
    chainId: 4663,
    query: { enabled: !!migrated },
  });

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash });

  if (migrated && v3Pool) {
    const swapUrl = `https://app.uniswap.org/swap?chain=robinhood&inputCurrency=${WETH}&outputCurrency=${token}`;
    return (
      <div className="glass-card border-green-500/20 bg-green-500/[0.04] p-6">
        <h3 className="font-display font-bold text-green-400">Graduated to Uniswap V3</h3>
        <p className="mt-1 break-all font-mono text-xs text-zinc-500">{v3Pool}</p>
        <a href={swapUrl} target="_blank" rel="noreferrer" className="btn-primary mt-4 inline-flex !bg-green-600 !shadow-none text-sm text-white">
          Trade on Uniswap →
        </a>
      </div>
    );
  }

  if (!graduated) return null;

  return (
    <div className="glass-card border-orange-500/25 bg-orange-500/[0.04] p-6">
      <h3 className="font-display font-bold text-orange-400">Ready to graduate</h3>
      <p className="mt-1 text-sm text-zinc-400">
        Bonding curve target hit. Anyone can migrate liquidity to Uniswap V3.
      </p>
      <button
        type="button"
        disabled={isPending || isConfirming}
        onClick={() =>
          writeContract({
            address: curve,
            abi: curveAbi,
            functionName: "migrateToUniswap",
            chainId: 4663,
          })
        }
        className="btn-primary mt-4 text-sm"
      >
        {isPending || isConfirming ? "Migrating…" : "Migrate to Uniswap"}
      </button>
    </div>
  );
}
