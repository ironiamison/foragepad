"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { curveAbi } from "@/lib/abi";
import { charityDisplayName, type CharityMeta } from "@/lib/charity";
import { formatUsd, ethToUsd } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";
import { shortAddress } from "@/lib/format";
import { explorerAddress } from "@/lib/explorer";

type Props = {
  token: `0x${string}`;
  symbol: string;
  meta?: CharityMeta | null;
  /** Bonding curve address (curve launches). */
  curve?: `0x${string}`;
  /** Instant pool launcher fee recipient (read from launch if instant). */
  instantFeeRecipient?: `0x${string}`;
  instantCreatorShareBps?: number;
  graduated?: boolean;
  /** ETH net in curve (realEthReserve). */
  curveRaisedEth?: number;
};

export function CharityPanel({
  token,
  symbol,
  meta,
  curve,
  instantFeeRecipient,
  instantCreatorShareBps,
  graduated,
  curveRaisedEth,
}: Props) {
  const ethUsd = useEthUsd();
  const { address, isConnected } = useAccount();
  const charityName = charityDisplayName(meta, symbol);

  const { data: onChainFeeRecipient } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "feeRecipient",
    chainId: 4663,
    query: { enabled: !!curve },
  });

  const { data: feeDistribution } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "feeDistribution",
    chainId: 4663,
    query: { enabled: !!curve },
  });

  const { data: postGradShare } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "postGradCreatorShareBps",
    chainId: 4663,
    query: { enabled: !!curve },
  });

  const { data: accrued, refetch: refetchAccrued } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "creatorFeesAccrued",
    chainId: 4663,
    query: { enabled: !!curve, refetchInterval: 15_000 },
  });

  const feeWallet = (onChainFeeRecipient ?? instantFeeRecipient ?? meta?.feeRecipient) as
    | `0x${string}`
    | undefined;

  const canClaim =
    isConnected &&
    feeWallet &&
    address?.toLowerCase() === feeWallet.toLowerCase() &&
    !!curve &&
    accrued != null &&
    accrued > BigInt(0);

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (isSuccess) refetchAccrued();
  }, [isSuccess, refetchAccrued]);

  const accruedEth = accrued != null ? Number(formatEther(accrued)) : 0;
  const lpSharePct = curve
    ? postGradShare != null
      ? Number(postGradShare) / 100
      : 50
    : instantCreatorShareBps != null
      ? instantCreatorShareBps / 100
      : 50;

  return (
    <div className="charity-panel">
      <div className="charity-panel-head">
        <span className="charity-panel-badge">Charity launch</span>
        <h3 className="charity-panel-title">{charityName}</h3>
      </div>

      <p className="charity-panel-lead">
        Trading fees from <strong>${symbol}</strong> route on-chain to the charity wallet below — transparent and
        verifiable by anyone.
      </p>

      <dl className="charity-panel-stats">
        {curve && curveRaisedEth != null && curveRaisedEth > 0 && !graduated && (
          <div className="charity-panel-stat">
            <dt>Raised in curve</dt>
            <dd className="mono">{formatUsd(ethToUsd(curveRaisedEth, ethUsd))}</dd>
          </div>
        )}
        {curve && (
          <div className="charity-panel-stat">
            <dt>Claimable trading fees</dt>
            <dd className="mono">
              {accruedEth.toFixed(6)} ETH
              {accruedEth > 0 && (
                <span className="charity-panel-stat-sub"> ≈ {formatUsd(ethToUsd(accruedEth, ethUsd))}</span>
              )}
            </dd>
          </div>
        )}
        <div className="charity-panel-stat">
          <dt>LP fee share → charity</dt>
          <dd className="mono">{lpSharePct.toFixed(0)}%</dd>
        </div>
      </dl>

      {feeWallet && (
        <div className="charity-panel-wallet">
          <span className="charity-panel-wallet-label">Charity wallet (on-chain)</span>
          <Link
            href={explorerAddress(feeWallet)}
            target="_blank"
            rel="noreferrer"
            className="charity-panel-wallet-link mono"
          >
            {shortAddress(feeWallet, 8)}
          </Link>
        </div>
      )}

      {meta?.charityUrl && (
        <a href={meta.charityUrl} target="_blank" rel="noreferrer" className="charity-panel-org-link">
          Learn about {charityName} →
        </a>
      )}

      <details className="charity-panel-transparency">
        <summary>How fees reach the charity</summary>
        <ul>
          {curve && (
            <>
              <li>
                <strong>Curve trades:</strong> 1.00% of each buy/sell accrues to{" "}
                <code>creatorFeesAccrued</code> on the bonding curve contract, claimable by the charity wallet.
              </li>
              <li>
                <strong>After graduation:</strong> {lpSharePct.toFixed(0)}% of the locked Uniswap pool&apos;s 1% swap
                fee is sent directly to the charity wallet when anyone collects LP fees.
              </li>
            </>
          )}
          {!curve && (
            <li>
              <strong>Instant pool:</strong> {lpSharePct.toFixed(0)}% of Uniswap V3 swap fees go to the charity
              wallet when LP fees are collected via the launcher.
            </li>
          )}
          <li>
            <strong>Protocol fee:</strong> Foragepad&apos;s platform fee is separate and funds the $FURNACE flywheel —
            not the charity wallet.
          </li>
          <li>
            Verify on{" "}
            <Link href={explorerAddress(token)} target="_blank" rel="noreferrer">
              Blockscout
            </Link>
            {curve && feeDistribution === 1 && (
              <>
                {" "}
                · curve <span className="mono">{shortAddress(curve, 6)}</span>
              </>
            )}
            .
          </li>
        </ul>
      </details>

      {canClaim && (
        <button
          type="button"
          disabled={isPending || isConfirming}
          onClick={() =>
            writeContract({
              address: curve!,
              abi: curveAbi,
              functionName: "claimCreatorFees",
              chainId: 4663,
            })
          }
          className="btn btn-primary charity-panel-claim"
        >
          {isPending || isConfirming ? "Claiming…" : `Claim ${accruedEth.toFixed(4)} ETH for ${charityName}`}
        </button>
      )}
    </div>
  );
}
