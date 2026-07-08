import Link from "next/link";

const PARTNERS = [
  { name: "Robinhood Chain", href: "https://robinhood.com", logo: "/assets/partner-rh.svg" },
  { name: "Uniswap V3", href: "https://docs.uniswap.org/contracts/v3/overview", logo: "/assets/partner-uniswap.svg" },
  { name: "The Furnace", href: "/", logo: "/assets/furnace-logo-sm.png" },
  { name: "hood.tech", href: "https://hood.tech", logo: "/assets/partner-hood.svg" },
];

export function PartnersStrip() {
  const items = [...PARTNERS, ...PARTNERS];

  return (
    <section className="partners-section">
      <h3 className="partners-title">The Furnace Partners</h3>
      <div className="partners-marquee-wrap">
        <div className="partners-marquee">
          {items.map((p, i) => (
            <Link key={`${p.name}-${i}`} href={p.href} className="partner-chip partner-chip-logo no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.logo} alt={p.name} className="partner-logo" height={32} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
