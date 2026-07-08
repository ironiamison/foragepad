"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Explore" },
  { href: "/launch", label: "Launch" },
  { href: "/bridge", label: "Bridge" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/docs", label: "Docs" },
] as const;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="mobile-nav lg:hidden" aria-label="Mobile">
      {ITEMS.map(({ href, label }) => {
        const active = pathname === href || (href !== "/" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={`mobile-nav-item ${active ? "mobile-nav-item-active" : ""}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
