"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { TokenSearch } from "@/components/TokenSearch";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/", label: "Explore" },
  { href: "/launch", label: "Launch" },
  { href: "/charity", label: "Impact" },
  { href: "/bridge", label: "Bridge" },
  { href: "/burn", label: "Burn" },
  { href: "/pulse", label: "Pulse" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/docs", label: "Docs" },
];

const EXTERNAL = [
  { href: "https://robinhoodchain.blockscout.com", label: "Chain" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  async function copySiteLink() {
    await navigator.clipboard.writeText(window.location.href);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="wordmark wordmark-with-logo wordmark-cap no-underline">
          <Logo size={58} className="wordmark-logo" />
          <span className="wordmark-text">Furnace</span>
        </Link>

        <nav className="header-nav hidden xl:flex" aria-label="Main">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`nav-bracket ${pathname === href || (href !== "/" && pathname.startsWith(href)) ? "nav-bracket-active" : ""}`}
            >
              <span className="nav-bracket-open">[</span>
              {label}
              <span className="nav-bracket-close">]</span>
            </Link>
          ))}
          {EXTERNAL.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="nav-bracket nav-bracket-external"
            >
              <span className="nav-bracket-open">[</span>
              {label}
              <span className="nav-bracket-close">]</span>
            </a>
          ))}
        </nav>

        <div className="header-right">
          <TokenSearch />

          <div className="header-actions">
            <a
              href="https://x.com/Foragepad"
              target="_blank"
              rel="noreferrer"
              className="icon-btn header-icon-btn hidden xl:flex"
              aria-label="Foragepad on X"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
              </svg>
            </a>
            <button type="button" className="icon-btn header-icon-btn hidden xl:flex" onClick={copySiteLink} aria-label="Copy link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
            </svg>
          </button>

          <span className="rh-chain-pill hidden xl:inline-flex">
            <span className="rh-chain-leaf" aria-hidden />
            Robinhood Chain
          </span>

          {isConnected && address ? (
            <button type="button" onClick={() => disconnect()} className="wallet-pill">
              <span className="wallet-avatar" aria-hidden />
              <span className="mono hidden sm:inline">
                {address.slice(0, 6)}…{address.slice(-4)}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isPending}
              onClick={() => connect({ connector: connectors[0] })}
              className="wallet-pill"
            >
              <span className="wallet-avatar" aria-hidden />
              <span className="hidden sm:inline">{isPending ? "…" : "Connect Wallet"}</span>
            </button>
          )}

          <button type="button" className="menu-btn xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M6 18L18 6" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
        </div>
      </div>

      {open && (
        <div className="mobile-menu xl:hidden">
          <div className="mobile-menu-search">
            <TokenSearch mobile />
          </div>
          {NAV.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="nav-bracket">
              [{label}]
            </Link>
          ))}
          {EXTERNAL.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="nav-bracket"
            >
              [{label}]
            </a>
          ))}
          <Link href="/launch" className="btn-forge-primary mt-2 w-full text-center" onClick={() => setOpen(false)}>
            Launch token
          </Link>
        </div>
      )}
    </header>
  );
}
