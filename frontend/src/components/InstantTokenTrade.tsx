"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useBalance,
  useConnect,
  usePublicClient,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { encodeFunctionData, formatEther, parseEther } from "viem";
import { erc20Abi, poolAbi, swapRouterAbi, wethAbi } from "@/lib/abi";
import { POOL_FEE, SWAP_ROUTER, WETH } from "@/lib/chain";
import { ethToUsd, formatUsd, usdToEth } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";

type Props = {
  token: `0x${string}`;
  pool: `0x${string}`;
  symbol: string;
};

const QUICK_BUY_USD = [25, 100, 250];
const Q96 = BigInt(2) ** BigInt(96);

function estimateBuyOut(ethIn: bigint, sqrtPriceX96: bigint): bigint {
  if (ethIn === BigInt(0) || sqrtPriceX96 === BigInt(0)) return BigInt(0);
  return (ethIn * Q96 * Q96) / (sqrtPriceX96 * sqrtPriceX96);
}

function estimateSellOut(tokenIn: bigint, sqrtPriceX96: bigint): bigint {
  if (tokenIn === BigInt(0) || sqrtPriceX96 === BigInt(0)) return BigInt(0);
  return (tokenIn * sqrtPriceX96 * sqrtPriceX96) / (Q96 * Q96);
}

export function InstantTokenTrade({ token, pool, symbol }: Props) {
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<"eth" | "usd">("eth");
  const [slippage, setSlippage] = useState("1");
  const [showSettings, setShowSettings] = useState(false);
  const [stepLabel, setStepLabel] = useState<string | null>(null);
  const ethUsd = useEthUsd();
  const publicClient = usePublicClient({ chainId: 4663 });
  const { address, isConnected } = useAccount();
  const { data: nativeBalance, refetch: refetchNativeBalance } = useBalance({
    address,
    chainId: 4663,
    query: { enabled: !!address },
  });
  const { connect, connectors, isPending: connectPending } = useConnect();
  const { writeContract, writeContractAsync, data: txHash, isPending, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const parsedEth =
    mode === "buy" && amount
      ? unit === "usd"
        ? parseEther(String(usdToEth(Number(amount), ethUsd)))
        : parseEther(amount)
      : BigInt(0);
  const tokenIn = mode === "sell" && amount ? parseEther(amount) : BigInt(0);
  const slippageBps = Math.min(50, Math.max(0, Math.round(Number(slippage) * 100) || 100));

  const { data: slot0 } = useReadContract({
    address: pool,
    abi: poolAbi,
    functionName: "slot0",
    chainId: 4663,
    query: { enabled: !!pool },
  });

  const sqrtPriceX96 = slot0 ? (slot0 as readonly [bigint, ...unknown[]])[0] : BigInt(0);

  const { data: wethBalance, refetch: refetchWethBalance } = useReadContract({
    address: WETH,
    abi: wethAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const { data: wethAllowance, refetch: refetchWethAllowance } = useReadContract({
    address: WETH,
    abi: wethAbi,
    functionName: "allowance",
    args: address ? [address, SWAP_ROUTER] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const { data: tokenBalance, refetch: refetchTokenBalance } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const { data: tokenAllowance, refetch: refetchTokenAllowance } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, SWAP_ROUTER] : undefined,
    chainId: 4663,
    query: { enabled: !!address },
  });

  const needsTokenApproval =
    mode === "sell" && tokenIn > BigInt(0) && (tokenAllowance == null || tokenAllowance < tokenIn);

  const quoteOutWei =
    mode === "buy" ? estimateBuyOut(parsedEth, sqrtPriceX96) : estimateSellOut(tokenIn, sqrtPriceX96);
  const quoteOut = quoteOutWei ? formatEther(quoteOutWei) : "0";
  const minOut =
    quoteOutWei > BigInt(0) ? (quoteOutWei * BigInt(10_000 - slippageBps)) / BigInt(10_000) : BigInt(0);

  const hasAmount = mode === "buy" ? parsedEth > BigInt(0) : tokenIn > BigInt(0);
  const busy = isPending || isConfirming || !!stepLabel;

  const setSellByPct = (pct: number) => {
    if (tokenBalance == null) return;
    const amt = pct >= 100 ? tokenBalance : (tokenBalance * BigInt(pct)) / BigInt(100);
    setAmount(formatEther(amt));
  };

  useEffect(() => {
    if (!isSuccess || stepLabel) return;
    refetchWethBalance();
    refetchWethAllowance();
    refetchTokenBalance();
    refetchTokenAllowance();
    refetchNativeBalance();
    reset();
    setAmount("");
  }, [isSuccess, stepLabel, refetchWethBalance, refetchWethAllowance, refetchTokenBalance, refetchTokenAllowance, refetchNativeBalance, reset]);

  const swapParams = (
    tokenInAddr: `0x${string}`,
    tokenOutAddr: `0x${string}`,
    amountIn: bigint,
    recipient: `0x${string}`
  ) =>
    ({
      tokenIn: tokenInAddr,
      tokenOut: tokenOutAddr,
      fee: POOL_FEE,
      recipient,
      amountIn,
      amountOutMinimum: minOut,
      sqrtPriceLimitX96: BigInt(0),
    }) as const;

  const handleBuy = async () => {
    if (!address || parsedEth === BigInt(0) || !publicClient) return;
    try {
      let wethBal = wethBalance ?? BigInt(0);
      if (wethBal < parsedEth) {
        setStepLabel("Wrap ETH");
        const wrapHash = await writeContractAsync({
          address: WETH,
          abi: wethAbi,
          functionName: "deposit",
          value: parsedEth - wethBal,
          chainId: 4663,
        });
        await publicClient.waitForTransactionReceipt({ hash: wrapHash });
        const refreshed = await refetchWethBalance();
        wethBal = refreshed.data ?? parsedEth;
      }

      let allowance = wethAllowance ?? BigInt(0);
      if (allowance < parsedEth) {
        setStepLabel("Approve WETH");
        const approveHash = await writeContractAsync({
          address: WETH,
          abi: wethAbi,
          functionName: "approve",
          args: [SWAP_ROUTER, parsedEth],
          chainId: 4663,
        });
        await publicClient.waitForTransactionReceipt({ hash: approveHash });
        const refreshed = await refetchWethAllowance();
        allowance = refreshed.data ?? parsedEth;
      }

      setStepLabel("Swap");
      const swapHash = await writeContractAsync({
        address: SWAP_ROUTER,
        abi: swapRouterAbi,
        functionName: "exactInputSingle",
        args: [swapParams(WETH, token, parsedEth, address)],
        chainId: 4663,
      });
      await publicClient.waitForTransactionReceipt({ hash: swapHash });
      setAmount("");
      refetchWethBalance();
      refetchWethAllowance();
      refetchTokenBalance();
      refetchNativeBalance();
      reset();
    } finally {
      setStepLabel(null);
    }
  };

  const handleSell = () => {
    if (!address || tokenIn === BigInt(0)) return;
    const swapData = encodeFunctionData({
      abi: swapRouterAbi,
      functionName: "exactInputSingle",
      args: [swapParams(token, WETH, tokenIn, SWAP_ROUTER)],
    });
    const unwrapData = encodeFunctionData({
      abi: swapRouterAbi,
      functionName: "unwrapWETH9",
      args: [minOut, address],
    });
    writeContract({
      address: SWAP_ROUTER,
      abi: swapRouterAbi,
      functionName: "multicall",
      args: [[swapData, unwrapData]],
      chainId: 4663,
    });
  };

  const submitLabel = !isConnected
    ? connectPending
      ? "Connecting…"
      : "Connect wallet"
    : busy
      ? stepLabel ?? "Confirming…"
      : !hasAmount
        ? "Enter an amount"
        : mode === "buy"
          ? `Buy ${symbol}`
          : needsTokenApproval
            ? `Approve ${symbol}`
            : `Sell ${symbol}`;

  return (
    <div className="token-trade-panel token-trade-panel-pump">
      <div className="token-trade-tabs token-trade-tabs-pump">
        {(["buy", "sell"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setAmount("");
            }}
            className={`token-trade-tab token-trade-tab-${m} ${mode === m ? "token-trade-tab-active" : ""}`}
          >
            {m === "buy" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>

      <div className="token-trade-amount-wrap">
        <div className="token-trade-amount-row">
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="token-trade-amount-input mono"
            placeholder="0"
            aria-label={mode === "buy" ? "Amount to buy" : "Amount to sell"}
          />
          {mode === "buy" ? (
            <button
              type="button"
              className="token-trade-unit-toggle"
              onClick={() => {
                setUnit((u) => (u === "eth" ? "usd" : "eth"));
                setAmount("");
              }}
            >
              {unit === "eth" ? "ETH" : "USD"} ⇅
            </button>
          ) : (
            <span className="token-trade-unit-label">{symbol}</span>
          )}
        </div>
      </div>

      {mode === "buy" && (
        <div className="token-trade-quick token-trade-quick-pump">
          {QUICK_BUY_USD.map((usd) => (
            <button
              key={usd}
              type="button"
              onClick={() => {
                setUnit("usd");
                setAmount(String(usd));
              }}
              className="token-trade-quick-btn token-trade-quick-btn-pump"
            >
              ${usd}
            </button>
          ))}
        </div>
      )}

      <div className="token-trade-balance-row">
        <span className="token-trade-balance">
          {mode === "buy" ? (
            <>
              Balance{" "}
              <span className="mono">
                {nativeBalance != null ? Number(formatEther(nativeBalance.value)).toFixed(4) : "—"} ETH
              </span>
              {nativeBalance != null && ethUsd > 0 && (
                <span className="token-trade-balance-usd">
                  {" "}
                  ({formatUsd(ethToUsd(Number(formatEther(nativeBalance.value)), ethUsd))})
                </span>
              )}
            </>
          ) : (
            <>
              Balance{" "}
              <span className="mono">
                {tokenBalance != null
                  ? Number(formatEther(tokenBalance)).toLocaleString(undefined, { maximumFractionDigits: 2 })
                  : "—"}{" "}
                {symbol}
              </span>
            </>
          )}
        </span>
        <div className="token-trade-balance-actions">
          {mode === "sell" && (
            <button
              type="button"
              className="token-trade-max-btn"
              disabled={tokenBalance == null || tokenBalance === BigInt(0)}
              onClick={() => setSellByPct(100)}
            >
              MAX
            </button>
          )}
          <button
            type="button"
            className="token-trade-settings-btn"
            onClick={() => setShowSettings((s) => !s)}
            aria-label="Slippage settings"
          >
            ⚙
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="token-trade-slippage token-trade-slippage-pop">
          <span>Slippage</span>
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
      )}

      {hasAmount && (
        <div className="token-trade-quote token-trade-quote-pump">
          <span>You receive ≈</span>
          <span className="mono token-trade-quote-value">
            {Number(quoteOut).toLocaleString(undefined, { maximumFractionDigits: 4 })}{" "}
            {mode === "buy" ? symbol : "ETH"}
          </span>
        </div>
      )}

      {!isConnected ? (
        <button
          type="button"
          disabled={connectPending}
          onClick={() => connect({ connector: connectors[0] })}
          className="token-trade-submit token-trade-submit-buy"
        >
          {submitLabel}
        </button>
      ) : mode === "buy" ? (
        <button
          type="button"
          disabled={!hasAmount || busy}
          onClick={handleBuy}
          className={`token-trade-submit ${hasAmount ? "token-trade-submit-buy" : "token-trade-submit-idle"}`}
        >
          {submitLabel}
        </button>
      ) : needsTokenApproval ? (
        <button
          type="button"
          disabled={!hasAmount || busy}
          onClick={() =>
            writeContract({
              address: token,
              abi: erc20Abi,
              functionName: "approve",
              args: [SWAP_ROUTER, tokenIn],
              chainId: 4663,
            })
          }
          className={`token-trade-submit ${hasAmount ? "token-trade-submit-sell" : "token-trade-submit-idle"}`}
        >
          {submitLabel}
        </button>
      ) : (
        <button
          type="button"
          disabled={!hasAmount || busy}
          onClick={handleSell}
          className={`token-trade-submit ${hasAmount ? "token-trade-submit-sell" : "token-trade-submit-idle"}`}
        >
          {submitLabel}
        </button>
      )}
    </div>
  );
}
