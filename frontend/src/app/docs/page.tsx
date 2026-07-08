import Link from "next/link";
import { DocsLayout } from "@/components/DocsLayout";
import { PLATFORM_BURN_LABEL, PLATFORM_FEE_LABEL, PLATFORM_TREASURY_LABEL } from "@/lib/chain";

export const metadata = {
  title: "Docs — The Furnace",
  description: "Documentation for The Furnace launchpad on Robinhood Chain.",
};

export default function DocsOverviewPage() {
  return (
    <DocsLayout
      title="The Furnace Docs"
      description="Everything you need to launch, trade, and graduate tokens on Robinhood Chain."
    >
      <p className="docs-lead">
        The Furnace is a bonding-curve launchpad on Robinhood Chain (4663). Launch for gas only,
        trade on-chain curves, and graduate to Uniswap V3 — with a {PLATFORM_FEE_LABEL} protocol fee split between
        <strong> {PLATFORM_TREASURY_LABEL} treasury</strong> and <strong>{PLATFORM_BURN_LABEL} $FURNACE burn</strong>.
      </p>

      <div className="docs-card-grid">
        <Link href="/docs/getting-started" className="docs-card no-underline">
          <span className="docs-card-icon">Start</span>
          <h3>Getting Started</h3>
          <p>Wallet setup, chain config, and your first visit.</p>
        </Link>
        <Link href="/docs/launch" className="docs-card no-underline">
          <span className="docs-card-icon">Launch</span>
          <h3>Launch a Token</h3>
          <p>Four steps: identity, fees, profile, deploy.</p>
        </Link>
        <Link href="/docs/trading" className="docs-card no-underline">
          <span className="docs-card-icon">Trade</span>
          <h3>Trading & Curves</h3>
          <p>Buy and sell on the bonding curve before graduation.</p>
        </Link>
        <Link href="/docs/fees" className="docs-card no-underline">
          <span className="docs-card-icon">Fees</span>
          <h3>Fees & Burn</h3>
          <p>Custom fee modes plus the {PLATFORM_FEE_LABEL} protocol fee split.</p>
        </Link>
        <Link href="/docs/graduation" className="docs-card no-underline">
          <span className="docs-card-icon">Grad</span>
          <h3>Graduation</h3>
          <p>How tokens migrate to Uniswap V3 liquidity.</p>
        </Link>
        <Link href="/docs/profiles" className="docs-card no-underline">
          <span className="docs-card-icon">Types</span>
          <h3>Token Profiles</h3>
          <p>Memecoin, Growth, Bluechip, and Custom presets.</p>
        </Link>
        <Link href="/docs/api" className="docs-card no-underline">
          <span className="docs-card-icon">API</span>
          <h3>Launch API</h3>
          <p>Launch tokens programmatically — non-custodial, you sign the tx.</p>
        </Link>
        <Link href="/docs/marketing" className="docs-card no-underline">
          <span className="docs-card-icon">New</span>
          <h3>Marketing &amp; Onboarding</h3>
          <p>Plain-English guide for first-timers — every angle, no jargon.</p>
        </Link>
      </div>

      <h2>Quick links</h2>
      <ul>
        <li><Link href="/launch">Launch Token</Link> — open the deploy wizard</li>
        <li><Link href="/pulse">Pulse</Link> — live graduation board</li>
        <li><Link href="/">Explore</Link> — browse all launches</li>
        <li><Link href="/docs/api">Launch API</Link> — deploy tokens programmatically</li>
        <li><Link href="/docs/faq">FAQ</Link> — common questions</li>
      </ul>
    </DocsLayout>
  );
}
