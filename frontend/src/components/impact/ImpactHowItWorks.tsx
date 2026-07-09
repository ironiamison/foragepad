import type { ReactNode } from "react";
import { FEE_PATH_STEPS } from "@/lib/impactData";

const ICONS: Record<string, ReactNode> = {
  trade: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M7 10h10l-3-3M17 14H7l3 3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  fee: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v8M9 11h4.5a2 2 0 110 4H9" strokeLinecap="round" />
    </svg>
  ),
  wallet: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 8h14a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8z" />
      <path d="M16 14h4v4h-4a2 2 0 010-4z" />
    </svg>
  ),
  receipt: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 4h12v16l-3-2-3 2-3-2-3 2V4z" />
      <path d="M9 9h6M9 13h6" strokeLinecap="round" />
    </svg>
  ),
};

export function ImpactHowItWorks() {
  return (
    <section className="impact-section impact-how">
      <div className="impact-section-head impact-section-head-center">
        <p className="impact-kicker">How it works</p>
        <h2 className="impact-heading">From trade to impact</h2>
      </div>

      <ol className="impact-flow">
        {FEE_PATH_STEPS.map((step, i) => (
          <li key={step.key} className="impact-flow-step">
            <div className="impact-flow-node">
              <span className="impact-flow-icon">{ICONS[step.key]}</span>
              <span className="impact-flow-label">{step.label}</span>
              <span className="impact-flow-detail">{step.detail}</span>
            </div>
            {i < FEE_PATH_STEPS.length - 1 && (
              <span className="impact-flow-connector" aria-hidden>
                →
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ImpactFeePath() {
  return (
    <section className="impact-section impact-fee-path">
      <div className="impact-fee-path-inner">
        <div className="impact-fee-path-copy">
          <p className="impact-kicker">Fee path</p>
          <h2 className="impact-heading">Every dollar has an address</h2>
          <p className="impact-lead impact-lead-sm">
            Creator fees never pass through Foragepad. They move straight from the pool to the wallet you designate at
            launch.
          </p>
        </div>

        <div className="impact-fee-diagram">
          <div className="impact-fee-lane">
            <span className="impact-fee-node impact-fee-node-trade">Trade</span>
            <span className="impact-fee-line-v" aria-hidden />
            <span className="impact-fee-node">Creator fee</span>
            <span className="impact-fee-line-v" aria-hidden />
            <span className="impact-fee-node impact-fee-node-accent">Charity wallet</span>
            <span className="impact-fee-line-v" aria-hidden />
            <span className="impact-fee-node impact-fee-node-receipt">Public receipt</span>
          </div>
          <p className="impact-fee-caption mono">100% of creator fees · immutable at deploy</p>
        </div>
      </div>
    </section>
  );
}

export function ImpactTransparency() {
  return (
    <section className="impact-section impact-audit">
      <div className="impact-section-head impact-section-head-center">
        <p className="impact-kicker">Transparency</p>
        <h2 className="impact-heading">Built to be audited</h2>
      </div>

      <div className="impact-audit-grid">
        {[
          {
            title: "Immutable routing",
            body: "Fee recipient is set in the contract at launch — not editable by Foragepad after deploy.",
          },
          {
            title: "Public metadata",
            body: "Cause name, wallet, and website are pinned to IPFS or stored on-chain for auditors and aggregators.",
          },
          {
            title: "Open receipts",
            body: "Every transfer is a normal on-chain transaction on Robinhood Chain, searchable on Blockscout.",
          },
        ].map((item) => (
          <article key={item.title} className="impact-audit-card">
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>

      <p className="impact-disclaimer">
        Foragepad is a permissionless launchpad, not a registered charity or payment processor. Fee routing is on-chain
        and transparent; tax deductibility depends on your jurisdiction. Always verify wallet addresses before
        launching.
      </p>
    </section>
  );
}
