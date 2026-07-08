"use client";

import { useState } from "react";
import { tokenExternalLinks } from "@/lib/externalLinks";

export function TokenExternalLinks({ token, pool }: { token: `0x${string}`; pool?: `0x${string}` }) {
  const [copied, setCopied] = useState(false);
  const links = tokenExternalLinks(token, pool);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="token-ext">
      <div className="token-ext-head">
        <span className="token-ext-title">Trade &amp; track elsewhere</span>
        <button type="button" onClick={copy} className="token-ext-copy">
          {copied ? "Copied" : "Copy address"}
        </button>
      </div>
      <div className="token-ext-grid">
        {links.map((l) => (
          <a key={l.id} href={l.href} target="_blank" rel="noreferrer noopener" className="token-ext-link">
            {l.label}
            <span aria-hidden>↗</span>
          </a>
        ))}
      </div>
      <p className="token-ext-note">Opens external sites. Listing depends on each aggregator indexing Robinhood Chain.</p>
    </div>
  );
}
