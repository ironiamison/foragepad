import { DocsLayout } from "@/components/DocsLayout";
import { PLATFORM_BURN_LABEL, PLATFORM_FEE_LABEL, PLATFORM_TREASURY_LABEL } from "@/lib/chain";

export const metadata = { title: "Launch a Token — The Furnace Docs" };

export default function LaunchDocsPage() {
  return (
    <DocsLayout title="Launch a Token" description="Step-by-step guide to the 4-step Furnace launch wizard.">
      <h2>Step 1 — Token&apos;s Identity</h2>
      <ul>
        <li><strong>Name</strong> (max 30 characters)</li>
        <li><strong>Ticker</strong> (max 10 characters)</li>
        <li><strong>Description</strong> (max 255 characters)</li>
        <li><strong>Token image</strong> and optional banner (uploaded to IPFS when configured)</li>
        <li><strong>Social links</strong> — Twitter, Telegram, Discord, Website, GitHub, GitBook</li>
      </ul>
      <p>Metadata is stored on-chain via an IPFS or inline JSON URI.</p>

      <h2>Step 2 — Chains &amp; Fees</h2>
      <p>Robinhood Chain is the only supported network in v1. Configure:</p>
      <ul>
        <li><strong>Fee distribution</strong> — Staking, Creator, Buyback &amp; Burn, Add Liquidity, or None</li>
        <li><strong>Bonding curve fee</strong> — fixed at 1.50%</li>
        <li><strong>Post-graduation creator share</strong> — 50% to 90% of the graduated pool&apos;s 1% swap fee (rest to protocol)</li>
        <li><strong>Creator fee wallet</strong> — required when Creator mode is enabled</li>
        <li><strong>Fee sharing</strong> — route creator fees to one or more wallets, or to verified social handles (Twitter/GitHub/etc.) that link a wallet via signature, split on-chain by a fee splitter</li>
      </ul>
      <p>
        A fixed <strong>{PLATFORM_FEE_LABEL} protocol fee</strong> on all trades splits between{" "}
        <strong>{PLATFORM_TREASURY_LABEL} treasury</strong> and <strong>{PLATFORM_BURN_LABEL} Buyback Vault</strong>{" "}
        to market-buy and burn <strong>$FURNACE</strong>.
      </p>

      <h2>Step 3 — Token Profile</h2>
      <p>Choose a curve preset: Memecoin, Growth, Bluechip, or Custom. Set token supply (10K, 1M, 10M, 100M, or 1B) and review starting vs graduation market cap targets in the UI.</p>

      <h2>Step 4 — Launch Token</h2>
      <p>
        Review your configuration, optionally add a <strong>developer buy</strong> (ETH sent with the launch transaction), connect your wallet, and confirm. On success you are redirected to your token page.
      </p>
      <p className="docs-callout">Launches cost gas only — there is no platform launch fee.</p>
    </DocsLayout>
  );
}
