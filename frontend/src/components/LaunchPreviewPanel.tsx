"use client";

import { useEffect, useState } from "react";
import { LaunchFormState, supplyAmount } from "@/lib/types";
import { CONTRACTS, PLATFORM_BURN_BPS, PLATFORM_TREASURY_BPS } from "@/lib/chain";
import { IconFire, IconRobinhoodChain } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { fitImageDimensions, loadImageDimensions, resolveImageSrc } from "@/lib/imagePreview";

function supplyDisplay(supply: LaunchFormState["tokenSupply"]): string {
  return supplyAmount(supply).toLocaleString();
}

function formatPrice(startingMcap: number, supply: LaunchFormState["tokenSupply"]): string {
  const units = supplyAmount(supply);
  const price = startingMcap / units;
  if (price >= 0.01) return `$${price.toFixed(4)}`;
  if (price >= 0.0001) return `$${price.toFixed(6)}`;
  return `$${price.toFixed(8)}`;
}

function formatMcap(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

const PREVIEW_MAX = 168;

export function LaunchPreviewPanel({ form }: { form: LaunchFormState }) {
  const ticker = form.symbol ? form.symbol.toUpperCase() : "FORGE";
  const name = form.name || "ForgeCoin";
  const previewMode = !CONTRACTS.factory;
  const platformFee = (form.platformFeeBps / 100).toFixed(2);
  const totalFee = (form.bondingCurveFeeBps / 100).toFixed(2);
  const creatorFee = ((form.bondingCurveFeeBps - form.platformFeeBps) / 100).toFixed(2);
  const treasuryFee = (PLATFORM_TREASURY_BPS / 100).toFixed(2);
  const burnFee = (PLATFORM_BURN_BPS / 100).toFixed(2);
  const totalFeeBps = Math.max(1, form.bondingCurveFeeBps);
  const creatorPct = ((form.bondingCurveFeeBps - form.platformFeeBps) / totalFeeBps) * 100;
  const treasuryPct = (PLATFORM_TREASURY_BPS / totalFeeBps) * 100;
  const burnPct = (PLATFORM_BURN_BPS / totalFeeBps) * 100;
  const curvePct = Math.round(form.liquidityRatio * 0.5325 * 10) / 10;
  const imageSrc = form.imageUrl ? resolveImageSrc(form.imageUrl) : "";

  const [artSize, setArtSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!imageSrc) {
      setArtSize(null);
      return;
    }

    let cancelled = false;
    loadImageDimensions(imageSrc)
      .then(({ width, height }) => {
        if (!cancelled) {
          setArtSize(fitImageDimensions(width, height, PREVIEW_MAX, PREVIEW_MAX));
        }
      })
      .catch(() => {
        if (!cancelled) setArtSize({ width: PREVIEW_MAX, height: PREVIEW_MAX });
      });

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  const price = formatPrice(form.startingMcap, form.tokenSupply);
  const mcap = formatMcap(form.startingMcap);
  const description = form.description || "A token forged on Robinhood Chain.";

  return (
    <aside className="launch-preview-panel">
      <div className="launch-preview-head">
        <h2 className="launch-preview-title">
          <span className="launch-preview-dot" aria-hidden />
          Live preview
        </h2>
        {previewMode && <span className="launch-preview-mode-btn">Not deployed</span>}
      </div>

      <div className="launch-preview-card">
        <div className={`launch-preview-art ${imageSrc ? "launch-preview-art-has-image" : ""}`}>
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageSrc}
              alt=""
              className="launch-preview-art-img launch-preview-art-upload"
              style={artSize ? { width: artSize.width, height: artSize.height } : undefined}
            />
          ) : (
            <Logo size={88} showGlow className="launch-preview-logo" />
          )}
        </div>

        <p className="launch-preview-ticker" key={ticker}>{ticker}</p>
        <p className="launch-preview-name">{name}</p>

        <span className="launch-preview-chain">
          <IconRobinhoodChain size={14} />
          Robinhood Chain
        </span>

        <p className="launch-preview-desc">{description}</p>

        <div className="launch-preview-stats">
          <div>
            <span className="launch-preview-stat-label">Price</span>
            <span className="launch-preview-stat-value launch-preview-flash" key={price}>{price}</span>
          </div>
          <div>
            <span className="launch-preview-stat-label">Market cap</span>
            <span className="launch-preview-stat-value launch-preview-flash" key={mcap}>{mcap}</span>
          </div>
          <div>
            <span className="launch-preview-stat-label">Supply</span>
            <span
              className="launch-preview-stat-value launch-preview-stat-sm launch-preview-flash"
              key={supplyDisplay(form.tokenSupply)}
            >
              {supplyDisplay(form.tokenSupply)}
            </span>
          </div>
          <div>
            <span className="launch-preview-stat-label">
              Bonding curve
              <span className="launch-preview-stat-info" title="Estimated curve fill at launch">ⓘ</span>
            </span>
            <span className="launch-preview-stat-value launch-preview-flash" key={curvePct}>{curvePct}%</span>
          </div>
        </div>

        <div className="launch-preview-progress">
          <div className="launch-preview-progress-row">
            <div className="launch-preview-progress-track">
              <div className="launch-preview-progress-fill" style={{ width: `${curvePct}%` }} />
            </div>
            <span className="launch-preview-progress-pct">{curvePct}%</span>
          </div>
          <p className="launch-preview-progress-label">
            Graduates to Uniswap V3 · <span className="launch-preview-flash" key={form.graduationMcap}>{formatMcap(form.graduationMcap)}</span>
          </p>
        </div>

        <div className="launch-preview-fee">
          <div className="launch-preview-fee-head">
            <span>Total trade fee</span>
            <span className="mono">{totalFee}%</span>
          </div>
          <div className="launch-preview-fee-bar">
            <span className="launch-preview-fee-seg launch-preview-fee-creator" style={{ width: `${creatorPct}%` }} />
            <span className="launch-preview-fee-seg launch-preview-fee-treasury" style={{ width: `${treasuryPct}%` }} />
            <span className="launch-preview-fee-seg launch-preview-fee-burn" style={{ width: `${burnPct}%` }} />
          </div>
          <div className="launch-preview-fee-legend">
            <span><i className="launch-preview-fee-dot launch-preview-fee-creator" />Creator pool {creatorFee}%</span>
            <span><i className="launch-preview-fee-dot launch-preview-fee-treasury" />Treasury {treasuryFee}%</span>
            <span><i className="launch-preview-fee-dot launch-preview-fee-burn" />$FURNACE burn {burnFee}%</span>
          </div>
        </div>
      </div>

      <div className="launch-preview-info">
        <span className="launch-preview-info-icon" aria-hidden>
          ⓘ
        </span>
        <p>
          Once launched, liquidity is locked and cannot be removed. Please ensure all details are correct.
          You can&apos;t change these settings after launch.
        </p>
      </div>

      <div className="launch-preview-footer">
        <div className="launch-preview-foot-item">
          <span className="launch-preview-foot-icon">
            <IconFire size={14} />
          </span>
          <div>
            <span className="launch-preview-foot-label">Network</span>
            <span className="launch-preview-foot-value">Robinhood Chain</span>
          </div>
        </div>
        <div className="launch-preview-foot-item">
          <span className="launch-preview-foot-icon launch-preview-foot-icon-coin">◉</span>
          <div>
            <span className="launch-preview-foot-label">Fee</span>
            <span className="launch-preview-foot-value">{platformFee}% $FURNACE</span>
          </div>
        </div>
        <div className="launch-preview-foot-item">
          <span className="launch-preview-foot-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 2L4 8v8l8 6 8-6V8l-8-6z" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
          <div>
            <span className="launch-preview-foot-label">Liquidity</span>
            <span className="launch-preview-foot-value">Uniswap V3</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
