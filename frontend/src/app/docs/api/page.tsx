import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Launch API — The Furnace Docs" };

export default function ApiDocsPage() {
  return (
    <DocsLayout
      title="Launch API"
      description="Launch tokens programmatically. Non-custodial — Furnace prepares the transaction, you sign it."
    >
      <h2>How it works</h2>
      <p>
        The launch API is <strong>non-custodial</strong>. You send your token parameters, Furnace pins the
        metadata to IPFS and returns the exact transaction (<code>to</code>, <code>data</code>, <code>value</code>)
        for the <code>FurnaceLaunchFactory.launchToken</code> call on Robinhood Chain (chain ID <code>4663</code>).
        You then sign and broadcast that transaction from your own wallet. Furnace never touches your keys.
      </p>

      <h2>Endpoint</h2>
      <p>
        <code>POST https://foragepad.com/api/launch/prepare</code>
      </p>
      <p>
        Send a <code>GET</code> to the same URL to fetch the live machine-readable spec (fields, defaults, and the
        current factory address).
      </p>

      <h2>Request body</h2>
      <ul>
        <li><code>name</code> — string, required</li>
        <li><code>symbol</code> — string, required (≤ 10 chars)</li>
        <li><code>description</code> — string, optional</li>
        <li><code>image</code> — image URL or <code>ipfs://</code>, optional</li>
        <li><code>banner</code> — image URL, optional</li>
        <li><code>socials</code> — <code>{"{ twitter, telegram, discord, github, gitbook, website }"}</code>, optional</li>
        <li><code>profile</code> — <code>Memecoin | Growth | Bluechip | Custom</code> (default <code>Growth</code>)</li>
        <li><code>feeDistribution</code> — <code>Creator | BuybackBurn | AddLiquidity | Staking | None</code> (default <code>None</code>)</li>
        <li><code>bondingCurveFeeBps</code> — fixed at <code>150</code> (1.50% total trade fee)</li>
        <li><code>postGradFeeBps</code> — creator share of post-graduation Uniswap pool fees, in bps: <code>0</code>–<code>9000</code> (default <code>5000</code> = 50%)</li>
        <li><code>tokenSupply</code> — <code>10K | 1M | 10M | 100M | 1B | 10B</code> (default <code>1B</code>)</li>
        <li><code>developerBuyEth</code> — optional ETH to buy your own token at launch</li>
        <li><code>feeRecipient</code> — <code>0x</code> address receiving creator fees (Creator mode)</li>
        <li><code>feeRecipients</code> / <code>feeBps</code> — arrays for on-chain fee splitting (Creator mode)</li>
      </ul>

      <h2>Example — prepare</h2>
      <pre>
        <code>{`curl -X POST https://foragepad.com/api/launch/prepare \\
  -H "content-type: application/json" \\
  -d '{
    "name": "ForgeCoin",
    "symbol": "FORGE",
    "description": "A token forged on Robinhood Chain.",
    "profile": "Growth",
    "socials": { "twitter": "https://x.com/forgecoin" }
  }'`}</code>
      </pre>
      <p>Response:</p>
      <pre>
        <code>{`{
  "chainId": 4663,
  "to": "0x...factory",
  "data": "0x...calldata",
  "value": "0",
  "metadataUri": "ipfs://...",
  "note": "Sign and broadcast this transaction from your own wallet..."
}`}</code>
      </pre>

      <h2>Example — sign &amp; broadcast (viem)</h2>
      <pre>
        <code>{`import { createWalletClient, http, defineChain } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const rhc = defineChain({
  id: 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.mainnet.chain.robinhood.com"] } },
});

const prep = await fetch("https://foragepad.com/api/launch/prepare", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "ForgeCoin", symbol: "FORGE" }),
}).then((r) => r.json());

const account = privateKeyToAccount(process.env.PRIVATE_KEY);
const wallet = createWalletClient({ account, chain: rhc, transport: http() });

const hash = await wallet.sendTransaction({
  to: prep.to,
  data: prep.data,
  value: BigInt(prep.value),
});
console.log("launch tx:", hash);`}</code>
      </pre>

      <p className="docs-callout">
        The new token and bonding-curve addresses are emitted in the <code>Launched</code> event of the
        transaction receipt. The 1.50% total trade fee and the {`0.50%`} protocol split are enforced by the
        contract regardless of API input.
      </p>
    </DocsLayout>
  );
}
