"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { formatEther, parseEther } from "viem";
import { stakingAbi, erc20Abi } from "@/lib/abi";

type Props = {
  stakingPool: `0x${string}`;
  token: `0x${string}`;
  symbol: string;
};

export function StakingPanel({ stakingPool, token, symbol }: Props) {
  const [amount, setAmount] = useState("");
  const { address, isConnected } = useAccount();
  const { writeContract, data: txHash, isPending, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const { data: staked, refetch: refetchStaked } = useReadContract({
    address: stakingPool,
    abi: stakingAbi,
    functionName: "stakedBalance",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const { data: pending, refetch: refetchPending } = useReadContract({
    address: stakingPool,
    abi: stakingAbi,
    functionName: "pendingReward",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!address, refetchInterval: 10_000 },
  });

  const { data: totalStaked } = useReadContract({
    address: stakingPool,
    abi: stakingAbi,
    functionName: "totalStaked",
    chainId: 4663,
  });

  const { data: balance } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, stakingPool] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const amt = amount ? parseEther(amount) : BigInt(0);
  const needsApproval = amt > BigInt(0) && (allowance == null || allowance < amt);

  useEffect(() => {
    if (!isSuccess) return;
    refetchStaked();
    refetchPending();
    refetchAllowance();
    reset();
    setAmount("");
  }, [isSuccess, refetchStaked, refetchPending, refetchAllowance, reset]);

  return (
    <div className="glass-card p-6">
      <h3 className="font-display text-lg font-bold">Stake {symbol}</h3>
      <p className="mt-1 text-xs text-zinc-500">Earn ETH from trading fees</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/[0.06] bg-black/25 p-4">
          <div className="section-label">Your stake</div>
          <div className="font-mono mt-1 text-lg">
            {staked != null ? Number(formatEther(staked)).toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-orange-500/15 bg-orange-500/[0.04] p-4">
          <div className="section-label">Pending ETH</div>
          <div className="font-mono mt-1 text-lg text-orange-400">
            {pending != null ? Number(formatEther(pending)).toFixed(6) : "—"}
          </div>
        </div>
      </div>

      {totalStaked != null && (
        <p className="mt-3 text-xs text-zinc-600">
          {Number(formatEther(totalStaked)).toLocaleString()} {symbol} staked total
        </p>
      )}

      <input
        type="number"
        min="0"
        step="any"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Amount"
        className="input mt-5 font-mono"
      />

      {balance != null && (
        <button
          type="button"
          className="mt-2 text-xs text-orange-400 hover:underline"
          onClick={() => setAmount(formatEther(balance))}
        >
          Wallet: {Number(formatEther(balance)).toLocaleString()} {symbol}
        </button>
      )}

      {!isConnected ? (
        <p className="mt-5 text-center text-sm text-zinc-500">Connect wallet to stake</p>
      ) : (
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!amount || isPending || isConfirming}
            onClick={() => {
              if (!amount) return;
              if (needsApproval) {
                writeContract({
                  address: token,
                  abi: erc20Abi,
                  functionName: "approve",
                  args: [stakingPool, parseEther(amount)],
                  chainId: 4663,
                });
              } else {
                writeContract({
                  address: stakingPool,
                  abi: stakingAbi,
                  functionName: "stake",
                  args: [parseEther(amount)],
                  chainId: 4663,
                });
              }
            }}
            className="btn-primary flex-1 text-sm"
          >
            {isPending || isConfirming ? "…" : needsApproval ? "Approve" : "Stake"}
          </button>
          <button
            type="button"
            disabled={!amount || isPending || isConfirming}
            onClick={() =>
              writeContract({
                address: stakingPool,
                abi: stakingAbi,
                functionName: "withdraw",
                args: [parseEther(amount)],
                chainId: 4663,
              })
            }
            className="btn-secondary text-sm"
          >
            Unstake
          </button>
          <button
            type="button"
            disabled={!pending || pending === BigInt(0) || isPending || isConfirming}
            onClick={() =>
              writeContract({
                address: stakingPool,
                abi: stakingAbi,
                functionName: "claim",
                chainId: 4663,
              })
            }
            className="btn-secondary text-sm"
          >
            Claim
          </button>
        </div>
      )}
    </div>
  );
}
