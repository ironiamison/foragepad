"use client";

import Link from "next/link";
import {
  VERIFIED_CAUSES,
  STATIC_WALLET_CAUSES,
  charityLaunchHref,
  etherscanAddress,
  shortAddress,
  type VerifiedCause,
} from "@/lib/verifiedCauses";
import { CauseLogoBanner } from "@/components/impact/CauseLogo";

function CauseCard({ cause, compact }: { cause: VerifiedCause; compact?: boolean }) {
  const hasStaticWallet = cause.walletType === "static" && cause.wallet;

  return (
    <article className={`impact-cause-card${compact ? " impact-cause-card-compact" : ""}`}>
      <CauseLogoBanner id={cause.id} name={cause.name} logoUrl={cause.logoUrl} />

      <div className="impact-cause-card-header">
        <div className="impact-cause-card-meta">
          <p className="impact-cause-card-category">{cause.category}</p>
          <h3 className="impact-cause-card-name">{cause.name}</h3>
        </div>
        {hasStaticWallet ? (
          <span className="impact-cause-status impact-cause-status-verified">Verified</span>
        ) : (
          <span className="impact-cause-status">Get wallet</span>
        )}
      </div>

      {!compact && <p className="impact-cause-card-desc">{cause.description}</p>}

      {hasStaticWallet && cause.wallet ? (
        <div className="impact-cause-wallet-box">
          <span className="impact-cause-wallet-label">Official ETH wallet</span>
          <div className="impact-cause-wallet-row">
            <code className="mono">{shortAddress(cause.wallet)}</code>
            <a href={etherscanAddress(cause.wallet)} target="_blank" rel="noreferrer">
              Etherscan ↗
            </a>
          </div>
        </div>
      ) : (
        <p className="impact-cause-dynamic-hint">
          Uses a dynamic address via The Giving Block — copy the ETH wallet from their official page before
          launching.
        </p>
      )}

      <div className="impact-cause-card-actions">
        <Link href={charityLaunchHref(cause)} className="impact-btn impact-btn-primary impact-btn-sm">
          {hasStaticWallet ? "Launch for this cause" : "Start launch"}
        </Link>
        <a href={cause.cryptoDonationUrl} target="_blank" rel="noreferrer" className="impact-cause-official-link">
          Official crypto page ↗
        </a>
      </div>
    </article>
  );
}

export function ImpactVerifiedCauses() {
  const dynamicCauses = VERIFIED_CAUSES.filter((c) => c.walletType === "dynamic");

  return (
    <section id="verified-causes" className="impact-section impact-causes-dir">
      <div className="impact-section-head impact-section-head-center">
        <p className="impact-kicker">Verified causes</p>
        <h2 className="impact-heading">Choose where your fees go</h2>
        <p className="impact-lead impact-lead-sm">
          Every cause below links to an official crypto donation page. Trading fees on your token are sent to the
          wallet that organization controls.
        </p>
      </div>

      <ol className="impact-causes-steps">
        <li>
          <span className="impact-causes-step-num">1</span>
          Pick a cause
        </li>
        <li>
          <span className="impact-causes-step-num">2</span>
          Confirm their ETH wallet on the official site
        </li>
        <li>
          <span className="impact-causes-step-num">3</span>
          Launch — we wire fees to that wallet
        </li>
      </ol>

      <div className="impact-causes-block">
        <div className="impact-causes-block-head">
          <div className="impact-causes-block-title-row">
            <h3 className="impact-causes-block-title">Ready to launch</h3>
            <span className="impact-causes-count">{STATIC_WALLET_CAUSES.length} causes</span>
          </div>
          <p className="impact-causes-block-lead">
            Wallet address is published on the org&apos;s site — we pre-fill it in the launch wizard.
          </p>
        </div>
        <div className="impact-causes-grid impact-causes-grid-ready">
          {STATIC_WALLET_CAUSES.map((cause) => (
            <CauseCard key={cause.id} cause={cause} />
          ))}
        </div>
      </div>

      <div className="impact-causes-block">
        <div className="impact-causes-block-head">
          <div className="impact-causes-block-title-row">
            <h3 className="impact-causes-block-title">Confirm wallet first</h3>
            <span className="impact-causes-count">{dynamicCauses.length} causes</span>
          </div>
          <p className="impact-causes-block-lead">
            These orgs use The Giving Block — open their page, copy the ETH address they show you, then paste it at
            launch.
          </p>
        </div>
        <div className="impact-causes-grid impact-causes-grid-more">
          {dynamicCauses.map((cause) => (
            <CauseCard key={cause.id} cause={cause} compact />
          ))}
        </div>
      </div>

      <p className="impact-causes-footer-note">
        Fees arrive as ETH on Robinhood Chain at the same 0x address the org controls on Ethereum.{" "}
        <a href="https://thegivingblock.com/donate/" target="_blank" rel="noreferrer">
          Browse 1,900+ more causes on The Giving Block ↗
        </a>
      </p>
    </section>
  );
}
