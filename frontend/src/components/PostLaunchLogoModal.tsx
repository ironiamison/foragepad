"use client";

import { useCallback, useEffect, useState } from "react";
import { dexScreenerProfileUrl } from "@/lib/externalLinks";
import { buildLogoCopyPack, downloadLogoImage } from "@/lib/logoPack";
import type { TokenMetadata } from "@/lib/metadata";
import { ipfsToHttp } from "@/lib/metadata";

type Props = {
  token: string;
  pool?: string;
  symbol: string;
  name: string;
  meta?: TokenMetadata | null;
  imageUrl?: string | null;
  hasLogo: boolean;
  open: boolean;
  instant?: boolean;
  onClose: () => void;
};

export function PostLaunchLogoModal({
  token,
  pool,
  symbol,
  name,
  meta,
  imageUrl,
  hasLogo,
  open,
  instant = true,
  onClose,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const dexHref = dexScreenerProfileUrl(token, pool);
  const resolvedImage = imageUrl ?? (meta?.image ? ipfsToHttp(meta.image) : null);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    setDownloadError(null);
  }, [open]);

  useEffect(() => {
    if (open && hasLogo) {
      const t = window.setTimeout(onClose, 2500);
      return () => window.clearTimeout(t);
    }
  }, [open, hasLogo, onClose]);

  const handleCopy = useCallback(async () => {
    const text = buildLogoCopyPack({ name, symbol, token, pool, meta });
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [name, symbol, token, pool, meta]);

  const handleDownload = useCallback(async () => {
    if (!resolvedImage) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      await downloadLogoImage(resolvedImage, `${symbol.toLowerCase()}-logo.png`);
    } catch {
      setDownloadError("Download failed — try saving from the logo URL in the copy pack.");
    } finally {
      setDownloading(false);
    }
  }, [resolvedImage, symbol]);

  if (!open) return null;

  if (hasLogo) {
    return (
      <div className="post-launch-backdrop" role="dialog" aria-modal aria-labelledby="post-launch-title">
        <div className="post-launch-card post-launch-card-success">
          <h2 id="post-launch-title" className="post-launch-title">
            Logo live on trading apps
          </h2>
          <p className="post-launch-desc">
            DexScreener picked up your profile — {symbol} should now show its photo on aggregators and
            wallets that mirror DexScreener.
          </p>
          <button type="button" className="btn btn-primary post-launch-primary" onClick={onClose}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="post-launch-backdrop" role="dialog" aria-modal aria-labelledby="post-launch-title">
      <div className="post-launch-card">
        <p className="post-launch-kicker">One more step</p>
        <h2 id="post-launch-title" className="post-launch-title">
          {name} is live — add its photo to trading apps
        </h2>
        <p className="post-launch-desc">
          {instant
            ? "Your logo is saved on Foragepad. Trading apps (GMGN, basedbot, DEXTools, etc.) pull photos from DexScreener — upload once there and it propagates everywhere."
            : "Your logo is saved on Foragepad. After your curve graduates to Uniswap, upload it on DexScreener so trading apps pick it up."}
        </p>

        {resolvedImage && (
          <div className="post-launch-preview">
            <img src={resolvedImage} alt="" className="post-launch-preview-img" />
            <span className="post-launch-preview-label">256×256 PNG recommended on DexScreener</span>
          </div>
        )}

        <ol className="post-launch-steps">
          <li>Open DexScreener and click <strong>Update Token Info</strong></li>
          <li>Verify with the wallet that launched {symbol}</li>
          <li>Paste your details (copy pack below) and upload the logo</li>
        </ol>

        <div className="post-launch-actions">
          <a href={dexHref} target="_blank" rel="noreferrer" className="btn btn-primary post-launch-primary">
            Open DexScreener
          </a>
          <button type="button" className="btn btn-outline post-launch-secondary" onClick={handleCopy}>
            {copied ? "Copied!" : "Copy details"}
          </button>
          {resolvedImage && (
            <button
              type="button"
              className="btn btn-outline post-launch-secondary"
              disabled={downloading}
              onClick={handleDownload}
            >
              {downloading ? "Downloading…" : "Download logo"}
            </button>
          )}
        </div>

        {downloadError && <p className="post-launch-error">{downloadError}</p>}

        <p className="post-launch-foot">
          {instant
            ? "We’ll check DexScreener automatically — this modal closes when your logo goes live."
            : "Come back after graduation or use the sidebar card anytime."}
        </p>

        <button type="button" className="post-launch-dismiss" onClick={onClose}>
          I&apos;ll do this later
        </button>
      </div>
    </div>
  );
}
