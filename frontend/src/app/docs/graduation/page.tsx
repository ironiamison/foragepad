import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Graduation — The Furnace Docs" };

export default function GraduationDocsPage() {
  return (
    <DocsLayout title="Graduation" description="How tokens migrate from the curve to Uniswap V3.">
      <h2>What is graduation?</h2>
      <p>
        Graduation is when a token&apos;s bonding curve reaches its target market cap. Liquidity migrates to a
        <strong> Uniswap V3</strong> pool on Robinhood Chain and the curve is marked graduated.
      </p>

      <h2>Progress tracking</h2>
      <p>
        <strong>Pulse</strong> sorts tokens into three buckets: Newly Created, Almost Graduated (65%+), and Graduated (100%).
        Progress is read directly from the curve contract&apos;s <code>graduationProgressBps</code>.
      </p>

      <h2>Migration</h2>
      <p>
        After graduation, use the migrate panel on the token page if manual migration is required, or trade via the Uniswap link once the pool is live.
      </p>

      <h2>LP locking — and fees for life</h2>
      <p>
        At migration the entire Uniswap V3 position is transferred to the <strong>Furnace LP Locker</strong>, which
        has <em>no</em> withdraw or decrease-liquidity function — the code to move the liquidity simply does not
        exist. That makes graduated liquidity unruggable by anyone, including the creator and the protocol.
      </p>
      <p>
        Crucially, the position is <strong>locked, not burned</strong>. A locked position stays alive and keeps
        earning the pool&apos;s 1% swap fee on every trade, forever. Anyone can permissionlessly call{" "}
        <code>collectForToken</code> on the locker to sweep those accrued fees; they&apos;re split on-chain between
        the creator and the protocol treasury by the creator&apos;s <strong>post-graduation share</strong>, chosen
        at launch (50%–90%). Nobody can redirect that split.
      </p>
      <p className="docs-callout">
        The upshot: a creator earns from their token twice — the 1% creator pool while it trades on the curve, and a
        majority share of the Uniswap pool fee for the entire life of the token after graduation.
      </p>
    </DocsLayout>
  );
}
