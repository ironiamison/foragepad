"use client";

import { useEffect } from "react";
import {
  useAccount,
  useBalance,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { formatEther } from "viem";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { WalletButton } from "@/components/WalletButton";
import { CONTRACTS, PLATFORM_BURN_LABEL } from "@/lib/chain";
import { vaultAbi } from "@/lib/abi";
import { ethToUsd } from "@/lib/market";

function fmtEth(wei?: bigint, digits = 4): string {
  if (wei == null) return "—";
  return Number(formatEther(wei)).toLocaleString(undefined, { maximumFractionDigits: digits });
}

export default function BurnPage() {
  const vault = CONTRACTS.vault;
  const { isConnected } = useAccount();

  const { data: balance, refetch: refetchBalance } = useBalance({
    address: vault,
    chainId: 4663,
    query: { enabled: !!vault, refetchInterval: 15_000 },
  });

  const { data: burnedWei, refetch: refetchBurned } = useReadContract({
    address: vault,
    abi: vaultAbi,
    functionName: "totalBurned",
    chainId: 4663,
    query: { enabled: !!vault, refetchInterval: 15_000 },
  });

  const { data: maxChunk } = useReadContract({
    address: vault,
    abi: vaultAbi,
    functionName: "maxChunk",
    chainId: 4663,
    query: { enabled: !!vault },
  });

  const { writeContract, data: txHash, isPending, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (isSuccess) {
      refetchBalance();
      refetchBurned();
    }
  }, [isSuccess, refetchBalance, refetchBurned]);

  const vaultEth = balance?.value ?? BigInt(0);
  const hasFuel = vaultEth > BigInt(0);
  const vaultEthNum = Number(formatEther(vaultEth));

  return (
    <PageShell>
      <Header />
      <main className="container-main bridge-main">
        <header className="bridge-head">
          <span className="bridge-eyebrow">Buyback &amp; Burn</span>
          <h1 className="bridge-title">
            The <span className="fire-text">$FURNACE</span> flywheel
          </h1>
          <p className="bridge-sub">
            {PLATFORM_BURN_LABEL} of every trade on every token launched here flows into the Buyback Vault. It
            market-buys $FURNACE and burns it forever. Anyone can stoke the fire — right here, no tools, no leaving.
          </p>
        </header>

        {!vault ? (
          <div className="bridge-card" style={{ maxWidth: 560, margin: "0 auto" }}>
            <h2 className="bridge-card-title">Vault not configured yet</h2>
            <p className="bridge-card-body">
              The Buyback Vault address isn&apos;t set on this deployment. Once $FURNACE and its vault are live,
              burns run from this page automatically.
            </p>
          </div>
        ) : (
          <div className="burn-wrap">
            <div className="burn-stats">
              <div className="burn-stat">
                <p className="burn-stat-label">Fuel in the vault</p>
                <p className="burn-stat-value fire-text">{fmtEth(vaultEth)} ETH</p>
                <p className="burn-stat-sub">≈ {ethToUsd(vaultEthNum)}</p>
              </div>
              <div className="burn-stat">
                <p className="burn-stat-label">$FURNACE burned</p>
                <p className="burn-stat-value">{fmtEth(burnedWei as bigint | undefined, 0)}</p>
                <p className="burn-stat-sub">Gone forever</p>
              </div>
              <div className="burn-stat">
                <p className="burn-stat-label">Per-burn size</p>
                <p className="burn-stat-value">{fmtEth(maxChunk as bigint | undefined)} ETH</p>
                <p className="burn-stat-sub">Caps slippage</p>
              </div>
            </div>

            <div className="burn-action-card">
              <h2 className="bridge-card-title">Stoke the furnace</h2>
              <p className="bridge-card-body">
                Trigger a buyback now. The vault swaps up to {fmtEth(maxChunk as bigint | undefined)} ETH into
                $FURNACE and burns it. It&apos;s permissionless — anyone can run it, and it always pays the protocol,
                never you.
              </p>

              {!isConnected ? (
                <div style={{ marginTop: 16 }}>
                  <WalletButton />
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!hasFuel || isPending || isConfirming}
                  onClick={() =>
                    writeContract({
                      address: vault,
                      abi: vaultAbi,
                      functionName: "executeBuybackAll",
                      args: [BigInt(0)],
                      chainId: 4663,
                    })
                  }
                  className="bridge-cta"
                  style={{ marginTop: 16 }}
                >
                  {!hasFuel
                    ? "No fuel to burn yet"
                    : isPending || isConfirming
                      ? "Burning…"
                      : "Burn $FURNACE now"}
                </button>
              )}

              {isSuccess && <p className="burn-note-ok">Buyback executed — $FURNACE burned.</p>}
              {writeError && (
                <p className="burn-note-err">
                  Couldn&apos;t run the buyback. A $FURNACE/ETH pool needs liquidity before burns can execute.
                </p>
              )}
            </div>

            <ol className="bridge-steps">
              <li>
                <span className="bridge-step-num">1</span>
                <div>
                  <p className="bridge-step-title">Every trade fuels it</p>
                  <p className="bridge-step-desc">
                    {PLATFORM_BURN_LABEL} of each buy/sell on every launched token lands in the vault as ETH.
                  </p>
                </div>
              </li>
              <li>
                <span className="bridge-step-num">2</span>
                <div>
                  <p className="bridge-step-title">The vault buys $FURNACE</p>
                  <p className="bridge-step-desc">
                    On trigger, it market-buys $FURNACE on-chain and sends it to a dead address.
                  </p>
                </div>
              </li>
              <li>
                <span className="bridge-step-num">3</span>
                <div>
                  <p className="bridge-step-title">Supply shrinks forever</p>
                  <p className="bridge-step-desc">
                    More volume → more burned → scarcer $FURNACE. The flywheel runs on its own.
                  </p>
                </div>
              </li>
            </ol>

            <p className="bridge-footnote">
              Burns also run automatically on a schedule. This page lets anyone top up the fire in between — the
              accrued ETH is safe in the vault until it&apos;s burned.
            </p>
          </div>
        )}
      </main>
      <SiteFooter />
    </PageShell>
  );
}
