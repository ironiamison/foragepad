import { PLATFORM_FEE_LABEL, PLATFORM_BURN_LABEL, PLATFORM_TREASURY_LABEL } from "@/lib/chain";

const FEATURES = [
  {
    title: "Route rewards to your people",
    desc: "Split creator fees to any X, GitHub, Telegram, or wallet — verified by signature and paid out on-chain.",
    icon: <FeatureIcon src="/assets/feature-rewards.png" alt="" />,
  },
  {
    title: "No presale",
    desc: "Everyone buys on the same curve from block one.",
    icon: <FeatureIcon src="/assets/feature-presale.png" alt="" />,
  },
  {
    title: "On-chain curves",
    desc: "Price and liquidity follow the bonding curve in the contract.",
    icon: <FeatureIcon src="/assets/feature-curves.png" alt="" />,
  },
  {
    title: "Protocol fee",
    desc: `${PLATFORM_FEE_LABEL} total — ${PLATFORM_TREASURY_LABEL} treasury + ${PLATFORM_BURN_LABEL} $FURNACE burn.`,
    icon: <FeatureIcon src="/assets/feature-fee.png" alt="" />,
  },
  {
    title: "LP locked forever",
    desc: "Graduated liquidity is locked in Uniswap V3 — unruggable, and it keeps paying the creator fees for life.",
    icon: <FeatureIcon src="/assets/feature-lp.png" alt="" />,
  },
  {
    title: "Gas-only launch",
    desc: "No platform fee to deploy — you pay network gas on Robinhood Chain.",
    icon: <FeatureIcon src="/assets/feature-gas.png" alt="" />,
  },
  {
    title: "Robinhood Chain",
    desc: "Built for RH Chain finality — low fees, fast blocks.",
    icon: <FeatureIcon src="/assets/feature-chain.png" alt="" />,
  },
] as const;

export function FeaturesGrid() {
  return (
    <div className="features-grid">
      {FEATURES.map((f) => (
        <div key={f.title} className="feature-block">
          <span className="feature-block-icon">{f.icon}</span>
          <div>
            <p className="feature-block-title">{f.title}</p>
            <p className="feature-block-desc">{f.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function FeatureIcon({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="feature-block-icon-img" />;
}
