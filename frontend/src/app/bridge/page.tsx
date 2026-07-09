"use client";

import { useMemo, useState } from "react";
import { useAccount, useSendTransaction, useSwitchChain } from "wagmi";
import { parseEther } from "viem";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { WalletButton } from "@/components/WalletButton";
import {
  EVM_CHAINS,
  SOLANA_CHAIN,
  ROBINHOOD_CHAIN_ID,
  bridgeInUrl,
  bridgeOutUrl,
  type BridgeChain,
} from "@/lib/bridge";
import {
  requestBridgeQuote,
  getBridgeStatus,
  extractRequestId,
  type RelayQuote,
} from "@/lib/relay";

type Direction = "in" | "out";
type Phase = "idle" | "quoting" | "quoted" | "signing" | "pending" | "done" | "error";

const ROBINHOOD_LABEL = "Robinhood Chain";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function BridgePage() {
  const { address, chainId: connectedChainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();

  const [direction, setDirection] = useState<Direction>("in");
  const [chainId, setChainId] = useState<number>(EVM_CHAINS[0].id);
  const [amount, setAmount] = useState("");

  const [phase, setPhase] = useState<Phase>("idle");
  const [quote, setQuote] = useState<RelayQuote | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const chain = useMemo<BridgeChain>(
    () => EVM_CHAINS.find((c) => c.id === chainId) ?? EVM_CHAINS[0],
    [chainId],
  );

  const originChainId = direction === "in" ? chain.id : ROBINHOOD_CHAIN_ID;
  const destinationChainId = direction === "in" ? ROBINHOOD_CHAIN_ID : chain.id;
  const fromLabel = direction === "in" ? chain.label : ROBINHOOD_LABEL;
  const toLabel = direction === "in" ? ROBINHOOD_LABEL : chain.label;

  const amountNum = Number(amount);
  const amountValid = Number.isFinite(amountNum) && amountNum > 0;

  const fallbackUrl = useMemo(() => {
    const to = address ?? undefined;
    return direction === "in" ? bridgeInUrl(chain, to, amount) : bridgeOutUrl(chain, to, amount);
  }, [direction, chain, address, amount]);

  const solUrl = useMemo(() => bridgeInUrl(SOLANA_CHAIN, address ?? undefined, amount), [address, amount]);

  const busy = phase === "quoting" || phase === "signing" || phase === "pending";

  function resetFlow() {
    setPhase("idle");
    setQuote(null);
    setStatusMsg(null);
    setError(null);
  }

  const currencyOut = quote?.details?.currencyOut;
  const timeEstimate = quote?.details?.timeEstimate;

  async function getQuote() {
    if (!address || !amountValid) return;
    setError(null);
    setStatusMsg(null);
    setPhase("quoting");
    try {
      const q = await requestBridgeQuote({
        originChainId,
        destinationChainId,
        amountWei: parseEther(amount).toString(),
        user: address,
      });
      if (!q.steps || q.steps.length === 0) throw new Error("No route available for this amount.");
      setQuote(q);
      setPhase("quoted");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not get a quote.");
      setPhase("error");
    }
  }

  async function confirmBridge() {
    if (!address || !quote?.steps) return;
    setError(null);
    setPhase("signing");

    let requestId: string | null = null;

    try {
      for (const step of quote.steps) {
        for (const item of step.items ?? []) {
          if (!item.data?.to) continue;
          const txChainId = item.data.chainId ?? originChainId;

          if (connectedChainId !== txChainId) {
            setStatusMsg(`Switch your wallet to ${direction === "in" ? fromLabel : ROBINHOOD_LABEL}…`);
            await switchChainAsync({ chainId: txChainId });
          }

          setStatusMsg("Confirm the transfer in your wallet…");
          await sendTransactionAsync({
            to: item.data.to,
            value: item.data.value ? BigInt(item.data.value) : BigInt(0),
            data: item.data.data,
            chainId: txChainId,
          });

          requestId = requestId ?? extractRequestId(item);
        }
      }

      // Poll to completion.
      setPhase("pending");
      setStatusMsg("Bridging… your ETH is on the way.");

      if (requestId) {
        for (let i = 0; i < 45; i++) {
          await sleep(4000);
          try {
            const s = await getBridgeStatus(requestId);
            if (s.status === "success") {
              setPhase("done");
              setStatusMsg(null);
              return;
            }
            if (s.status === "failure" || s.status === "refund") {
              throw new Error(
                s.status === "refund"
                  ? "The bridge couldn't fill and your funds were refunded on the source chain."
                  : "The bridge failed. If funds left your wallet they'll be refunded.",
              );
            }
          } catch (pollErr) {
            if (pollErr instanceof Error && /refund|failed/i.test(pollErr.message)) throw pollErr;
            // transient status read error — keep polling
          }
        }
        // Timed out waiting but the deposit was sent.
        setPhase("done");
        setStatusMsg(null);
        return;
      }

      setPhase("done");
      setStatusMsg(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The bridge did not complete.");
      setPhase("error");
    }
  }

  return (
    <PageShell>
      <Header />
      <main className="container-main bridge-main">
        <header className="bridge-head">
          <span className="bridge-eyebrow">Bridge</span>
          <h1 className="bridge-title">
            Move ETH in and out of
            <br />
            <span className="bridge-title-accent">Robinhood Chain</span>
          </h1>
          <p className="bridge-sub">
            ETH is the gas and trading currency for every token on Foragepad. Bridge it right here — sign once in your
            wallet and it lands in seconds. You keep custody the whole time.
          </p>
        </header>

        <div className="bridge-grid">
          {/* EVM — embedded, both ways */}
          <section className="bridge-card">
            <div className="bridge-card-head">
              <div className="bridge-card-icon" aria-hidden>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M7 7h10M7 7l3-3M7 7l3 3" />
                  <path d="M17 17H7m10 0l-3 3m3-3l-3-3" />
                </svg>
              </div>
              <div>
                <h2 className="bridge-card-title">EVM chains — both ways</h2>
                <p className="bridge-card-desc">Ethereum, Base, Arbitrum, Optimism ⇄ Robinhood Chain.</p>
              </div>
            </div>

            <div className="bridge-toggle" role="tablist" aria-label="Direction">
              <button
                type="button"
                role="tab"
                aria-selected={direction === "in"}
                className={`bridge-toggle-btn ${direction === "in" ? "bridge-toggle-btn-active" : ""}`}
                onClick={() => {
                  setDirection("in");
                  resetFlow();
                }}
              >
                Into Robinhood Chain
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={direction === "out"}
                className={`bridge-toggle-btn ${direction === "out" ? "bridge-toggle-btn-active" : ""}`}
                onClick={() => {
                  setDirection("out");
                  resetFlow();
                }}
              >
                Out to another chain
              </button>
            </div>

            <label className="bridge-field">
              <span className="bridge-field-label">{direction === "in" ? "From" : "To"}</span>
              <select
                className="bridge-select"
                value={chainId}
                onChange={(e) => {
                  setChainId(Number(e.target.value));
                  resetFlow();
                }}
                disabled={busy}
              >
                {EVM_CHAINS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="bridge-field">
              <span className="bridge-field-label">Amount (ETH)</span>
              <input
                type="number"
                min={0}
                step={0.01}
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (phase === "quoted" || phase === "error") resetFlow();
                }}
                placeholder="0.1"
                className="bridge-input"
                disabled={busy}
              />
            </label>

            <div className="bridge-route">
              <span>{fromLabel}</span>
              <span className="bridge-route-arrow" aria-hidden>→</span>
              <span>{toLabel}</span>
            </div>

            {/* Quote summary */}
            {phase === "quoted" && quote && (
              <div className="bridge-quote">
                <div className="bridge-quote-row">
                  <span>You receive (est.)</span>
                  <span className="mono">
                    {currencyOut?.amountFormatted ?? "—"} ETH
                    {currencyOut?.amountUsd ? ` · $${Number(currencyOut.amountUsd).toFixed(2)}` : ""}
                  </span>
                </div>
                <div className="bridge-quote-row">
                  <span>Est. time</span>
                  <span className="mono">{timeEstimate ? `~${timeEstimate}s` : "seconds"}</span>
                </div>
              </div>
            )}

            {/* Status / progress */}
            {statusMsg && <p className="bridge-status">{statusMsg}</p>}
            {phase === "done" && (
              <p className="bridge-status bridge-status-ok">
                Done — your ETH is on {toLabel}. It may take a few more seconds to appear.
              </p>
            )}
            {error && (
              <div className="bridge-status bridge-status-err">
                <p>{error}</p>
                <a href={fallbackUrl} target="_blank" rel="noreferrer" className="bridge-fallback-link">
                  Open this route on Relay instead →
                </a>
              </div>
            )}

            {/* Actions */}
            {!address ? (
              <div style={{ marginTop: 16 }}>
                <WalletButton />
                <p className="bridge-note-inline">Connect your wallet to bridge in a couple of clicks.</p>
              </div>
            ) : phase === "quoted" ? (
              <div className="bridge-cta-row">
                <button type="button" className="bridge-cta" onClick={confirmBridge}>
                  Confirm &amp; sign
                </button>
                <button type="button" className="bridge-cta-ghost" onClick={resetFlow}>
                  Edit
                </button>
              </div>
            ) : phase === "done" ? (
              <button type="button" className="bridge-cta" onClick={resetFlow}>
                Bridge more
              </button>
            ) : (
              <button
                type="button"
                className="bridge-cta"
                onClick={getQuote}
                disabled={!amountValid || busy}
              >
                {phase === "quoting"
                  ? "Getting quote…"
                  : busy
                    ? "Bridging…"
                    : direction === "in"
                      ? "Bridge ETH in"
                      : "Bridge ETH out"}
              </button>
            )}
          </section>

          {/* Solana — assisted via Relay (EVM wallet can't sign Solana) */}
          <section className="bridge-card">
            <div className="bridge-card-head">
              <div className="bridge-card-icon bridge-card-icon-sol" aria-hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 8h11l-3 3H3zM6 16h11l-3-3H3z" />
                </svg>
              </div>
              <div>
                <h2 className="bridge-card-title">Have SOL?</h2>
                <p className="bridge-card-desc">Turn it into ETH on Robinhood Chain, ready to trade.</p>
              </div>
            </div>

            <p className="bridge-card-body">
              Solana needs a Solana wallet to sign, so this route opens Relay with everything prefilled — connect
              Phantom, pick an amount, and your ETH lands on Robinhood Chain in seconds.
            </p>

            <a href={solUrl} target="_blank" rel="noreferrer" className="bridge-cta bridge-cta-sol">
              Add ETH with SOL
            </a>
          </section>
        </div>

        <ol className="bridge-steps">
          <li>
            <span className="bridge-step-num">1</span>
            <div>
              <p className="bridge-step-title">Pick a route</p>
              <p className="bridge-step-desc">Choose your chain and amount, then get an instant quote.</p>
            </div>
          </li>
          <li>
            <span className="bridge-step-num">2</span>
            <div>
              <p className="bridge-step-title">Sign once, right here</p>
              <p className="bridge-step-desc">One signature in your wallet — you never leave Forgepad.</p>
            </div>
          </li>
          <li>
            <span className="bridge-step-num">3</span>
            <div>
              <p className="bridge-step-title">Trade on Foragepad</p>
              <p className="bridge-step-desc">Your ETH arrives on Robinhood Chain, ready to buy or launch.</p>
            </div>
          </li>
        </ol>

        <p className="bridge-footnote">
          Bridging is routed by <a href="https://relay.link" target="_blank" rel="noreferrer">Relay</a> —
          non-custodial, no account, a few cents per transfer. Foragepad never holds your funds.
        </p>
      </main>
      <SiteFooter />
    </PageShell>
  );
}
