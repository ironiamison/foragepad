import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Charity Launches — The Furnace Docs" };

export default function CharityDocsPage() {
  return (
    <DocsLayout
      title="Charity Launches"
      description="Launch a token that routes trading fees to a cause — on-chain and transparent."
    >
      <p>
        Charity launches use the same Foragepad contracts as any other token. The difference is{" "}
        <strong>fee routing</strong>: 100% of creator trading fees go to a wallet you specify at launch, stored in
        public metadata for anyone to verify.
      </p>

      <h2>How to launch</h2>
      <ol>
        <li>
          Go to <a href="/launch?charity=1">Launch</a> and enable <strong>Launch for a cause</strong>.
        </li>
        <li>
          Enter the <strong>charity or cause name</strong>, the <strong>charity wallet</strong> (must be a valid{" "}
          <code>0x</code> address), and optionally a website.
        </li>
        <li>Pick fair curve or instant pool, complete the wizard, and deploy.</li>
      </ol>

      <h2>Where fees go</h2>
      <table>
        <thead>
          <tr>
            <th>Phase</th>
            <th>Fee source</th>
            <th>Recipient</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Bonding curve</td>
            <td>1.00% creator pool of the 1.50% trade fee</td>
            <td>
              <code>feeRecipient</code> on the curve — accrues in <code>creatorFeesAccrued</code>
            </td>
          </tr>
          <tr>
            <td>After graduation</td>
            <td>Your % of the locked Uniswap pool&apos;s 1% swap fee</td>
            <td>
              Sent to <code>feeRecipient</code> when LP fees are collected (default 90% charity / 10% protocol on
              charity preset)
            </td>
          </tr>
          <tr>
            <td>Instant pool</td>
            <td>Uniswap V3 swap fees</td>
            <td>
              <code>feeRecipient</code> on the instant launcher position
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Transparency</h2>
      <ul>
        <li>
          Metadata includes <code>launchPurpose: &quot;charity&quot;</code>, <code>charityName</code>,{" "}
          <code>charityUrl</code>, and <code>feeRecipient</code>.
        </li>
        <li>
          Token pages show a <strong>Charity launch</strong> panel with the wallet, claimable fees, and an expandable
          fee-routing breakdown.
        </li>
        <li>
          Verify on{" "}
          <a href="https://robinhoodchain.blockscout.com" target="_blank" rel="noreferrer">
            Blockscout
          </a>{" "}
          — read <code>feeRecipient</code> and <code>creatorFeesAccrued</code> on the curve contract.
        </li>
      </ul>

      <h2>Protocol fee (separate)</h2>
      <p>
        Foragepad&apos;s platform fee (0.50% of trades) funds the Buyback Vault and $FURNACE flywheel. It does{" "}
        <strong>not</strong> go to the charity wallet.
      </p>

      <h2>Disclaimer</h2>
      <p className="docs-callout">
        Foragepad is permissionless software. We do not vet charities, provide tax receipts, or guarantee any
        organization&apos;s legitimacy. Confirm wallet addresses with the recipient before launching.
      </p>

      <p>
        <a href="/charity">← Back to Charity hub</a>
      </p>
    </DocsLayout>
  );
}
