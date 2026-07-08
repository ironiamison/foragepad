"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useConnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { formatEther, parseEther } from "viem";
import { curveAbi, erc20Abi } from "@/lib/abi";
import { PLATFORM_BURN_LABEL, PLATFORM_FEE_LABEL, PLATFORM_TREASURY_LABEL } from "@/lib/chain";
import { formatUsd, ethToUsd } from "@/lib/market";

type Props = {
  curve: `0x${string}`;
  token: `0x${string}`;
  symbol: string;
  preview?: boolean;
};

const QUICK_BUY = ["0.05", "0.1", "0.5", "1"];

export function TokenTrade({ curve, token, symbol, preview }: Props) {
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState("1");
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending: connectPending } = useConnect();
  const { writeContract, data: txHash, isPending, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const ethIn = mode === "buy" && amount ? parseEther(amount) : BigInt(0);
  const tokenIn = mode === "sell" && amount ? parseEther(amount) : BigInt(0);
  const slippageBps = Math.min(50, Math.max(0, Math.round(Number(slippage) * 100) || 100));

  const buyQuote = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "getQuoteBuy",
    args: [ethIn],
    chainId: 4663,
    query: { enabled: mode === "buy" && ethIn > BigInt(0) && !preview },
  });

  const sellQuote = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "getQuoteSell",
    args: [tokenIn],
    chainId: 4663,
    query: { enabled: mode === "sell" && tokenIn > BigInt(0) && !preview },
  });

  const { data: graduated } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "graduated",
    chainId: 4663,
    query: { enabled: !preview },
  });

  const { data: curveFeeBps } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "bondingCurveFeeBps",
    chainId: 4663,
    query: { enabled: !preview },
  });

  const { data: graduationEth } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "graduationEth",
    chainId: 4663,
    query: { enabled: !preview },
  });

  const { data: balance, refetch: refetchBalance } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!address && !preview },
  });

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, curve] : undefined,
    chainId: 4663,
    query: { enabled: !!address && !preview },
  });

  const needsApproval =
    mode === "sell" && tokenIn > BigInt(0) && (allowance == null || allowance < tokenIn);

  const setSellByPct = (pct: number) => {
    if (balance == null) return;
    const amt = pct >= 100 ? balance : (balance * BigInt(pct)) / BigInt(100);
    setAmount(formatEther(amt));
  };

  useEffect(() => {
    if (!isSuccess) return;
    refetchBalance();
    refetchAllowance();
    reset();
    setAmount("");
  }, [isSuccess, refetchBalance, refetchAllowance, reset]);

  if (graduated && !preview) return null;

  const quoteOutWei =
    mode === "buy" && buyQuote.data
      ? buyQuote.data[0]
      : mode === "sell" && sellQuote.data
        ? sellQuote.data[0]
        : BigInt(0);

  const quoteOut = quoteOutWei ? formatEther(quoteOutWei) : "0";
  const minOut = quoteOutWei > BigInt(0)
    ? (quoteOutWei * BigInt(10_000 - slippageBps)) / BigInt(10_000)
    : BigInt(0);

  const feePct = curveFeeBps != null ? (Number(curveFeeBps) / 100).toFixed(2) : "1.00";
  const gradUsd =
    graduationEth != null && Number(graduationEth) > 0
      ? formatUsd(ethToUsd(Number(formatEther(graduationEth))))
      : "~$44.0K";

  return (
    <div className="token-trade-panel">
      <div className="token-trade-tabs">
        {(["buy", "sell"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`token-trade-tab ${mode === m ? "token-trade-tab-active" : ""}`}
          >
            {m === "buy" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>

      <label className="token-trade-label">{mode === "buy" ? "You pay (ETH)" : `You sell (${symbol})`}</label>
      <input
        type="number"
        min="0"
        step="any"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="token-trade-input mono"
        placeholder="0.0"
        disabled={preview}
      />

      {mode === "buy" && (
        <div className="token-trade-quick">
          {QUICK_BUY.map((q) => (
            <button key={q} type="button" onClick={() => setAmount(q)} className="token-trade-quick-btn" disabled={preview}>
              {q}
            </button>
          ))}
        </div>
      )}

      {mode === "sell" && !preview && (
        <>
          <div className="token-trade-quick">
            {[25, 50, 75].map((p) => (
              <button
                key={p}
                type="button"
                className="token-trade-quick-btn"
                disabled={balance == null || balance === BigInt(0)}
                onClick={() => setSellByPct(p)}
              >
                {p}%
              </button>
            ))}
            <button
              type="button"
              className="token-trade-quick-btn token-trade-quick-btn-max"
              disabled={balance == null || balance === BigInt(0)}
              onClick={() => setSellByPct(100)}
            >
              MAX
            </button>
          </div>
          {balance != null && (
            <p className="token-trade-balance">
              Balance: {Number(formatEther(balance)).toLocaleString(undefined, { maximumFractionDigits: 2 })} {symbol}
            </p>
          )}
        </>
      )}

      <div className="token-trade-quote">
        <span className="token-trade-label">You receive</span>
        <span className="mono token-trade-quote-value">
          {Number(quoteOut).toLocaleString(undefined, { maximumFractionDigits: 4 })}{" "}
          <span className="text-muted">{mode === "buy" ? symbol : "ETH"}</span>
        </span>
      </div>

      <div className="token-trade-slippage">
        <span>Slippage tolerance</span>
        <div className="token-trade-slippage-opts">
          {["0.5", "1", "3"].map((s) => (
            <button
              key={s}
              type="button"
              className={`token-trade-quick-btn ${slippage === s ? "token-trade-quick-btn-active" : ""}`}
              onClick={() => setSlippage(s)}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>

      {preview ? (
        <p className="token-trade-preview-note">Preview mode — deploy the factory to trade on-chain.</p>
      ) : !isConnected ? (
        <button
          type="button"
          disabled={connectPending}
          onClick={() => connect({ connector: connectors[0] })}
          className="token-trade-submit"
        >
          {connectPending ? "Connecting…" : "Connect wallet"}
        </button>
      ) : mode === "buy" ? (
        <button
          type="button"
          disabled={!amount || isPending || isConfirming}
          onClick={() =>
            writeContract({
              address: curve,
              abi: curveAbi,
              functionName: "buy",
              args: [minOut],
              value: parseEther(amount),
              chainId: 4663,
            })
          }
          className="token-trade-submit"
        >
          {isPending || isConfirming ? "Confirming…" : `Buy ${symbol}`}
        </button>
      ) : needsApproval ? (
        <button
          type="button"
          disabled={!amount || isPending || isConfirming}
          onClick={() =>
            writeContract({
              address: token,
              abi: erc20Abi,
              functionName: "approve",
              args: [curve, parseEther(amount)],
              chainId: 4663,
            })
          }
          className="token-trade-submit token-trade-submit-secondary"
        >
          Approve {symbol}
        </button>
      ) : (
        <button
          type="button"
          disabled={!amount || isPending || isConfirming}
          onClick={() =>
            writeContract({
              address: curve,
              abi: curveAbi,
              functionName: "sell",
              args: [parseEther(amount), minOut],
              chainId: 4663,
            })
          }
          className="token-trade-submit token-trade-submit-secondary"
        >
          {isPending || isConfirming ? "Confirming…" : `Sell ${symbol}`}
        </button>
      )}

      <p className="token-trade-foot">
        Bonding curve · {feePct}% trade fee · {PLATFORM_FEE_LABEL} protocol fee ({PLATFORM_TREASURY_LABEL} treasury +
        {PLATFORM_BURN_LABEL} burn) · graduates at {gradUsd} mcap into a locked, fee-earning Uniswap LP.
      </p>
    </div>
  );
}
