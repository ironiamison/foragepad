import Link from "next/link";
import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "FAQ — The Furnace Docs" };

export default function FaqDocsPage() {
  return (
    <DocsLayout title="FAQ" description="Frequently asked questions about The Furnace.">
      <h2>Is launching free?</h2>
      <p>Yes. You only pay network gas on Robinhood Chain. There is no launch fee.</p>

      <h2>What is $FURNACE?</h2>
      <p>
        $FURNACE is the protocol token for Foragepad. <strong>50% of fees Foragepad receives</strong> are routed to
        the Buyback Vault, which market-buys and permanently burns $FURNACE — making supply deflationary as platform
        volume grows.
      </p>

      <h2>Can I launch without deploying contracts?</h2>
      <p>
        The frontend runs in preview mode without <code>NEXT_PUBLIC_FACTORY_ADDRESS</code>. You can explore the wizard and UI; live launches require deployed contracts.
      </p>

      <h2>Where is my token metadata stored?</h2>
      <p>
        On IPFS via Pinata when <code>PINATA_JWT</code> is configured, otherwise inline JSON in the metadata URI.
      </p>

      <h2>How do I find a token?</h2>
      <p>
        Paste a <code>0x</code> address in the header search, or search by symbol/name when contracts are live. Browse <Link href="/pulse">Pulse</Link> or <Link href="/">Explore</Link>.
      </p>

      <h2>Is this financial advice?</h2>
      <p>No. The Furnace is a hobby build. Tokens are highly speculative. Do your own research.</p>
    </DocsLayout>
  );
}
