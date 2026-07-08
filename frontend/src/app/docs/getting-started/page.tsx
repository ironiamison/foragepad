import Link from "next/link";
import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Getting Started — The Furnace Docs" };

export default function GettingStartedPage() {
  return (
    <DocsLayout title="Getting Started" description="Connect your wallet and prepare to launch on Robinhood Chain.">
      <h2>1. Add Robinhood Chain</h2>
      <p>
        The Furnace runs on <strong>Robinhood Chain</strong> (chain ID <code>4663</code>).
        Add the network to your wallet:
      </p>
      <div className="docs-code-block">
        <p>RPC: https://rpc.mainnet.chain.robinhood.com</p>
        <p>Explorer: https://robinhoodchain.blockscout.com</p>
        <p>Currency: ETH</p>
      </div>

      <h2>2. Connect wallet</h2>
      <p>
        Click <strong>Connect Wallet</strong> in the header. If you are on the wrong network, the site will prompt you to switch to chain 4663.
      </p>

      <h2>3. Get ETH for gas</h2>
      <p>
        Launches are <strong>free</strong> aside from gas. You will also need ETH if you choose an optional developer buy at launch, or to trade on curves.
      </p>

      <h2>4. Explore the app</h2>
      <ul>
        <li><Link href="/">Explore</Link> — all tokens</li>
        <li><Link href="/pulse">Pulse</Link> — newly created, almost graduated, graduated</li>
        <li><Link href="/portfolio">Portfolio</Link> — tokens you launched or hold</li>
        <li><Link href="/launch">Launch</Link> — deploy a new token</li>
      </ul>

      <h2>5. Deploy contracts (operators)</h2>
      <p>
        For live on-chain data, set <code>NEXT_PUBLIC_FACTORY_ADDRESS</code>, <code>NEXT_PUBLIC_VAULT_ADDRESS</code>, and <code>NEXT_PUBLIC_FURNACE_ADDRESS</code> in your environment after deploying from the <code>furnace/</code> contracts repo.
      </p>
    </DocsLayout>
  );
}
