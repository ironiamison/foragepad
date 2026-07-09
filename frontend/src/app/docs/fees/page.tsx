import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Fees & Flywheel — The Furnace Docs" };

export default function FeesDocsPage() {
  return (
    <DocsLayout title="Fees & Flywheel" description="Fee modes, platform burn, and the $FURNACE flywheel.">
      <h2>Platform fee (all trades)</h2>
      <p>
        Every buy and sell on Foragepad pays a protocol fee on trades across bonding curves and instant Uniswap V3
        pools.
      </p>
      <p className="docs-callout">
        <strong>50% of fees Foragepad receives</strong> are allocated to the Buyback Vault to market-buy and
        permanently burn <strong>$FURNACE</strong>. The remaining 50% funds platform operations, infrastructure, and
        growth.
      </p>
      <p className="text-sm text-[var(--text-muted)]">
        Fees accumulate in the vault automatically. Anyone can trigger a buyback on the{" "}
        <a href="/burn">Burn page</a>, and the hourly flywheel cron collects LP fees and executes burns when ETH is
        available.
      </p>

      <h2>Custom fee distribution</h2>
      <p>Launchers pick how the remaining curve fees are allocated:</p>
      <table className="docs-table">
        <thead>
          <tr><th>Mode</th><th>Behavior</th></tr>
        </thead>
        <tbody>
          <tr><td>Staking</td><td>Fees fund a staking pool; lockers earn trading fees</td></tr>
          <tr><td>Creator</td><td>Fees accrue to the token creator</td></tr>
          <tr><td>Buyback &amp; Burn</td><td>Fees buy back and burn the launched token</td></tr>
          <tr><td>Add Liquidity</td><td>Fees deepen liquidity at graduation</td></tr>
          <tr><td>None</td><td>No custom split — platform fee only</td></tr>
        </tbody>
      </table>
      <p className="text-sm text-[var(--text-muted)] mt-3">
        Creator mode routes fees to a wallet (or on-chain splitter) set at launch. A social handle doesn&apos;t need a
        wallet up front — Furnace reserves a managed wallet for it and the owner claims later by logging in.
      </p>

      <h2>Share rewards with your people (X, GitHub, or wallet)</h2>
      <p>
        In <strong>Creator</strong> mode you can split your share of trading fees (the 1.00% creator pool) across
        multiple people — by their <strong>X / Twitter</strong> handle, <strong>GitHub</strong> handle, or a raw{" "}
        <strong>wallet address</strong>. Great for paying a co-founder, a designer, a meme artist, or a whole team
        automatically, on-chain, forever.
      </p>

      <h3>What happens when you add a handle</h3>
      <p>
        A social handle can&apos;t hold ETH by itself, and you usually don&apos;t know the recipient&apos;s wallet.
        So you don&apos;t have to. When you add <code>@artist</code>:
      </p>
      <ol>
        <li>You assign a share in bps (1000 bps = 10%). No wallet, no signature needed from you.</li>
        <li>
          Furnace derives a <strong>managed wallet</strong> that belongs to that exact handle and points the
          handle&apos;s share at it on-chain. The same handle always maps to the same wallet.
        </li>
        <li>Fees for that handle accrue safely into the managed wallet as people trade.</li>
      </ol>

      <h3>What happens on-chain</h3>
      <p>
        If you add one or more recipients, Furnace deploys a small <strong>FeeSplitter</strong> contract at launch and
        points the token&apos;s creator fees at it. Each trade&apos;s creator-fee slice is allocated to recipients by
        their bps; whatever isn&apos;t assigned stays with you (the creator). Wallet recipients get their own address;
        social handles get their managed wallet.
      </p>

      <h3>How recipients claim their rewards</h3>
      <p>
        The recipient proves the handle is theirs by logging in with that account — then sweeps everything to a
        wallet they control:
      </p>
      <ol>
        <li>
          Go to <code>/claim</code> and <strong>log in with GitHub</strong> (X support is rolling out). This proves
          you own the handle the rewards were routed to.
        </li>
        <li>Connect the wallet you want paid to.</li>
        <li>
          Furnace scans every token that routed fees to your handle, shows your total, and — when you click{" "}
          <strong>Claim to my wallet</strong> — pulls the rewards from each splitter and forwards the ETH to your
          wallet. Gas is sponsored, so you don&apos;t need to pre-fund the managed wallet.
        </li>
      </ol>
      <p className="text-sm text-[var(--text-muted)]">
        Rewards accrue as people trade. There&apos;s no deadline — claim whenever you like. Because Furnace holds the
        managed wallet until you claim, this part of the flow is custodial: your funds are safe and always claimable,
        but they live in a Furnace-managed wallet until you sweep them out.
      </p>

      <h2>Curve vs post-grad fees</h2>
      <ul>
        <li><strong>Bonding curve fee</strong> — fixed 1.50% on every buy/sell while trading on the curve.</li>
        <li>
          <strong>Post-graduation fees, forever</strong> — after a token graduates, its liquidity is locked in the
          Furnace LP Locker (never withdrawable, so it can&apos;t be rugged) but the position keeps earning the
          Uniswap pool&apos;s 1% swap fee. Anyone can trigger a collection; it&apos;s split between the creator and
          the protocol by the creator&apos;s chosen share (50%–90%). Unlike burning the LP, locking keeps those
          fees alive — creators earn from their token for life.
        </li>
      </ul>

      <h2>The flywheel</h2>
      <p className="docs-callout">
        More launches → more volume → more protocol fees → <strong>50% buys and burns $FURNACE</strong> → scarcer
        $FURNACE supply over time.
      </p>
    </DocsLayout>
  );
}
