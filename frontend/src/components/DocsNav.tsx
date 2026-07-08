"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOC_NAV } from "@/lib/docs";

export function DocsNav() {
  const pathname = usePathname();

  return (
    <nav className="docs-nav">
      {DOC_NAV.map((item) => {
        const active = pathname === item.href || (item.href !== "/docs" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.id}
            href={item.href}
            className={`docs-nav-link ${active ? "docs-nav-link-active" : ""}`}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
