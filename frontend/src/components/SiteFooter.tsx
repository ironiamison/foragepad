import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PLATFORM_FEE_LABEL, PLATFORM_BURN_LABEL, PLATFORM_TREASURY_LABEL } from "@/lib/chain";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container-main footer-grid">
        <div>
          <div className="flex items-center gap-2">
            <Logo size={24} />
            <span className="wordmark wordmark-sm">furnace</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-[var(--text-muted)]">
            Fair-launch bonding curves on Robinhood Chain. {PLATFORM_FEE_LABEL} protocol fee — {PLATFORM_TREASURY_LABEL} treasury +
            {PLATFORM_BURN_LABEL} $FURNACE burn. LP locked forever at graduation, earning fees.
          </p>
        </div>

        <div>
          <p className="label mb-3">Platform</p>
          <nav className="footer-links">
            <Link href="/">Explore</Link>
            <Link href="/launch">Launch</Link>
            <Link href="/pulse">Pulse</Link>
            <Link href="/portfolio">Portfolio</Link>
            <Link href="/docs">Documentation</Link>
          </nav>
        </div>

        <div>
          <p className="label mb-3">Chain</p>
          <nav className="footer-links">
            <a href="https://robinhoodchain.blockscout.com" target="_blank" rel="noreferrer">
              Blockscout
            </a>
            <a href="https://rpc.mainnet.chain.robinhood.com" target="_blank" rel="noreferrer">
              RPC
            </a>
            <span className="text-[var(--text-muted)]">Chain ID 4663</span>
          </nav>
        </div>

        <div>
          <p className="label mb-3">Resources</p>
          <nav className="footer-links">
            <Link href="/docs">Whitepaper / docs</Link>
            <Link href="/docs/getting-started">Getting started</Link>
            <Link href="/docs/faq">FAQ</Link>
            <Link href="/bridge">Bridge ETH</Link>
          </nav>
        </div>

        <div>
          <p className="label mb-3">Community</p>
          <nav className="footer-links">
            <a href="https://x.com/Foragepad" target="_blank" rel="noreferrer">
              X / Twitter
            </a>
          </nav>
        </div>
      </div>

      <div className="container-main footer-bottom">
        <p className="text-xs text-[var(--text-muted)]">© {new Date().getFullYear()} The Furnace</p>
        <p className="text-xs text-[var(--text-muted)]">
          Robinhood Chain · 4663 · fair-launch bonding curves · LP locked forever at graduation
        </p>
      </div>
    </footer>
  );
}
