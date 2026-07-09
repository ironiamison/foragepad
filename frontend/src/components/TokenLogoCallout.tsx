"use client";

import { useCallback, useState } from "react";
import { dexScreenerProfileUrl } from "@/lib/externalLinks";
import { buildLogoCopyPack, downloadLogoImage } from "@/lib/logoPack";
import type { TokenMetadata } from "@/lib/metadata";

type Props = {
  token: string;
  pool?: string;
  symbol: string;
  name: string;
  meta?: TokenMetadata | null;
  imageUrl?: string | null;
  hasLogo?: boolean;
  /** Sidebar layout: stacked actions under the title */
  prominent?: boolean;
};

export function TokenLogoCallout({
  token,
  pool,
  symbol,
  name = "",
  meta,
  imageUrl,
  hasLogo,
  prominent,
}: Props) {
  const href = dexScreenerProfileUrl(token, pool);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const canCopy = Boolean(name || meta?.description || imageUrl || meta?.image);

  const handleCopy = useCallback(async () => {
    const text = buildLogoCopyPack({
      name: name || symbol,
      symbol,
      token,
      pool,
      meta,
    });
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [name, symbol, token, pool, meta]);

  const handleDownload = useCallback(async () => {
    const src = imageUrl ?? meta?.image;
    if (!src) return;
    setDownloading(true);
    try {
      await downloadLogoImage(src, `${symbol.toLowerCase()}-logo.png`);
    } catch {
      /* ignore — user can use copy pack URL */
    } finally {
      setDownloading(false);
    }
  }, [imageUrl, meta?.image, symbol]);

  return (
    <div className={`logo-callout ${prominent ? "logo-callout-prominent" : ""}`}>
      <div className="logo-callout-body">
        <span className="logo-callout-badge" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="9" cy="9" r="2" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </span>
        <div>
          <p className="logo-callout-title">
            {hasLogo ? "Logo live on trading apps" : "Add photo to trading apps"}
          </p>
          <p className="logo-callout-desc">
            GMGN, basedbot, DEXTools and most aggregators pull from DexScreener. Verify with your deployer
            wallet and upload once — it shows up everywhere.
          </p>
        </div>
      </div>
      <div className="logo-callout-actions">
        <a href={href} target="_blank" rel="noreferrer" className="btn btn-primary logo-callout-cta">
          {hasLogo ? "Manage on DexScreener" : "Open DexScreener"}
        </a>
        {canCopy && (
          <button type="button" className="btn btn-outline btn-sm logo-callout-cta" onClick={handleCopy}>
            {copied ? "Copied!" : "Copy details"}
          </button>
        )}
        {(imageUrl || meta?.image) && (
          <button
            type="button"
            className="btn btn-outline btn-sm logo-callout-cta"
            disabled={downloading}
            onClick={handleDownload}
          >
            {downloading ? "…" : "Download logo"}
          </button>
        )}
      </div>
    </div>
  );
}
