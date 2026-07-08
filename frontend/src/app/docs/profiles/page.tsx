import { DocsLayout } from "@/components/DocsLayout";

export const metadata = { title: "Token Profiles — The Furnace Docs" };

export default function ProfilesDocsPage() {
  return (
    <DocsLayout title="Token Profiles" description="Memecoin, Growth, Bluechip, and Custom curve presets.">
      <div className="docs-profile-grid">
        <div className="docs-profile-card">
          <span className="tag tag-accent">Popular</span>
          <h3>Memecoin</h3>
          <p>Lower graduation threshold (~$69K). Faster path to Uniswap.</p>
          <p className="mono text-xs text-muted">Higher volatility · Fixed curve</p>
        </div>
        <div className="docs-profile-card">
          <span className="tag">Balanced</span>
          <h3>Growth</h3>
          <p>Moderate graduation (~$150K). Default for most launches.</p>
          <p className="mono text-xs text-muted">Moderate volatility · Fixed curve</p>
        </div>
        <div className="docs-profile-card">
          <span className="tag">Stable</span>
          <h3>Bluechip</h3>
          <p>Higher graduation (~$500K). Deeper starting liquidity.</p>
          <p className="mono text-xs text-muted">Lower volatility · Fixed curve</p>
        </div>
        <div className="docs-profile-card">
          <span className="tag">Advanced</span>
          <h3>Custom</h3>
          <p>Set graduation, mcap, and curve ratio in the wizard.</p>
          <p className="mono text-xs text-muted">Full control · Custom curve</p>
        </div>
      </div>

      <h2>Supply options</h2>
      <p>Choose 100 million, 1 billion, or 10 billion tokens at launch. Supply is fixed at deploy time.</p>
    </DocsLayout>
  );
}
