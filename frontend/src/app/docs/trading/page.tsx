import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Trading & Curves — The Furnace Docs" };

export default function TradingDocsPage() {
  return (
    <DocsLayout title="Trading & Curves" description="How bonding curves work on The Furnace.">
      <h2>Bonding curves</h2>
      <p>
        Each launched token gets its own on-chain bonding curve contract. Price is determined by a virtual constant-product
        reserve model — buys push price up, sells push price down.
      </p>

      <h2>Buying</h2>
      <p>
        Send ETH to the curve&apos;s <code>buy</code> function. You receive tokens based on the current reserve state minus fees.
        Slippage protection is available via minimum tokens out.
      </p>

      <h2>Selling</h2>
      <p>
        Approve the curve to spend your tokens, then call <code>sell</code>. You receive ETH back minus fees.
      </p>

      <h2>Before graduation</h2>
      <p>
        All trading happens on the curve. The token page shows live market cap, reserve, graduation progress, and a chart that samples on-chain mcap over time.
      </p>

      <h2>After graduation</h2>
      <p>
        Once the curve target is hit, the token <strong>graduates</strong> to Uniswap V3. On-chain trading on the curve stops; use the Uniswap link on the token page.
      </p>
    </DocsLayout>
  );
}
