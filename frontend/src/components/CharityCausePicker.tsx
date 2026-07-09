"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  STATIC_WALLET_CAUSES,
  VERIFIED_CAUSES,
  shortAddress,
  verifiedCauseById,
  type VerifiedCause,
} from "@/lib/verifiedCauses";
import { isEthAddress } from "@/lib/feeShare";

type Props = {
  selectedId: string | null;
  charityName: string;
  charityUrl: string;
  feeAddress: string;
  onSelect: (cause: VerifiedCause) => void;
  onClear: () => void;
  onManualChange: (fields: {
    charityName?: string;
    feeAddress?: string;
    charityUrl?: string;
  }) => void;
};

export function CharityCausePicker({
  selectedId,
  charityName,
  charityUrl,
  feeAddress,
  onSelect,
  onClear,
  onManualChange,
}: Props) {
  const [query, setQuery] = useState("");
  const [customOpen, setCustomOpen] = useState(false);

  const selected = selectedId ? verifiedCauseById(selectedId) : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VERIFIED_CAUSES;
    return VERIFIED_CAUSES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q),
    );
  }, [query]);

  const readyCauses = filtered.filter((c) => c.walletType === "static" && c.wallet);
  const moreCauses = filtered.filter((c) => c.walletType === "dynamic");

  const handleSelect = (cause: VerifiedCause) => {
    setCustomOpen(false);
    onSelect(cause);
  };

  if (selected && !customOpen) {
    const walletReady = Boolean(selected.wallet && isEthAddress(feeAddress));
    return (
      <div className="charity-cause-selected">
        <div className="charity-cause-selected-head">
          <div className="charity-cause-selected-logo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selected.logoUrl} alt="" className="charity-cause-selected-logo" />
          </div>
          <div className="charity-cause-selected-copy">
            <p className="charity-cause-selected-label">Fees route to</p>
            <p className="charity-cause-selected-name">{selected.name}</p>
            <p className="charity-cause-selected-meta">{selected.category}</p>
          </div>
          <button type="button" className="charity-cause-change-btn" onClick={onClear}>
            Change
          </button>
        </div>

        {walletReady ? (
          <div className="charity-cause-ready-badge">
            <span className="charity-cause-ready-dot" aria-hidden />
            Wallet pre-filled · ready to launch
            <span className="charity-cause-ready-addr mono">{shortAddress(feeAddress)}</span>
          </div>
        ) : (
          <div className="charity-cause-wallet-step">
            <p className="charity-cause-wallet-step-title">Paste their ETH wallet</p>
            <p className="charity-cause-wallet-step-desc">
              {selected.name} uses a per-donor address via The Giving Block. Copy the ETH wallet from their{" "}
              <a href={selected.cryptoDonationUrl} target="_blank" rel="noreferrer">
                official crypto page ↗
              </a>{" "}
              and paste it below.
            </p>
            <input
              value={feeAddress}
              onChange={(e) => onManualChange({ feeAddress: e.target.value.trim() })}
              className={`launch-input ${feeAddress && !isEthAddress(feeAddress) ? "launch-input-invalid" : ""}`}
              placeholder="0x… from their donation page"
            />
          </div>
        )}

        <p className="launch-field-helper">
          90% of Uniswap LP fees and 100% of curve creator fees route to this wallet on-chain.
        </p>

        <button
          type="button"
          className="charity-cause-custom-link"
          onClick={() => {
            setCustomOpen(true);
            onClear();
          }}
        >
          Use a custom charity instead
        </button>
      </div>
    );
  }

  return (
    <div className="charity-cause-picker">
      <div className="charity-cause-picker-head">
        <p className="charity-cause-picker-title">Pick a verified cause</p>
        <p className="charity-cause-picker-sub">
          One tap fills name, wallet, and links. Launch a meme — fees go to charity.
        </p>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="launch-input charity-cause-search"
        placeholder="Search causes…"
        aria-label="Search verified causes"
      />

      {readyCauses.length > 0 && (
        <div className="charity-cause-section">
          <p className="charity-cause-section-label">
            <span className="charity-cause-section-dot" aria-hidden />
            Ready to launch — wallet included
          </p>
          <ul className="charity-cause-grid charity-cause-grid-ready">
            {readyCauses.map((cause) => (
              <CauseOption
                key={cause.id}
                cause={cause}
                active={selectedId === cause.id}
                ready
                onSelect={() => handleSelect(cause)}
              />
            ))}
          </ul>
        </div>
      )}

      {moreCauses.length > 0 && (
        <div className="charity-cause-section">
          <p className="charity-cause-section-label">More verified causes</p>
          <p className="charity-cause-section-hint">
            Name and links auto-fill — you paste the wallet from their crypto page.
          </p>
          <ul className="charity-cause-grid">
            {moreCauses.map((cause) => (
              <CauseOption
                key={cause.id}
                cause={cause}
                active={selectedId === cause.id}
                onSelect={() => handleSelect(cause)}
              />
            ))}
          </ul>
        </div>
      )}

      {filtered.length === 0 && (
        <p className="charity-cause-empty">No causes match &ldquo;{query}&rdquo;</p>
      )}

      <div className="charity-cause-picker-foot">
        <button
          type="button"
          className="charity-cause-custom-link"
          onClick={() => setCustomOpen(true)}
        >
          {customOpen ? "Custom charity" : "Custom charity — enter details manually"}
        </button>
        <Link href="/charity" className="charity-cause-browse-link">
          Browse all on Impact ↗
        </Link>
      </div>

      {customOpen && (
        <div className="charity-cause-custom-fields">
          <LaunchManualFields
            charityName={charityName}
            charityUrl={charityUrl}
            feeAddress={feeAddress}
            onManualChange={onManualChange}
          />
          {STATIC_WALLET_CAUSES.length > 0 && (
            <button
              type="button"
              className="charity-cause-custom-link"
              onClick={() => setCustomOpen(false)}
            >
              ← Back to verified causes
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function CauseOption({
  cause,
  active,
  ready,
  onSelect,
}: {
  cause: VerifiedCause;
  active: boolean;
  ready?: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        className={`charity-cause-option${active ? " charity-cause-option-active" : ""}${ready ? " charity-cause-option-ready" : ""}`}
        onClick={onSelect}
        aria-pressed={active}
      >
        <span className="charity-cause-option-logo-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cause.logoUrl} alt="" className="charity-cause-option-logo" />
        </span>
        <span className="charity-cause-option-body">
          <span className="charity-cause-option-name">{cause.name}</span>
          <span className="charity-cause-option-cat">{cause.category}</span>
        </span>
        {ready ? (
          <span className="charity-cause-option-badge">1-click</span>
        ) : (
          <span className="charity-cause-option-badge charity-cause-option-badge-muted">Verified</span>
        )}
      </button>
    </li>
  );
}

function LaunchManualFields({
  charityName,
  charityUrl,
  feeAddress,
  onManualChange,
}: {
  charityName: string;
  charityUrl: string;
  feeAddress: string;
  onManualChange: Props["onManualChange"];
}) {
  return (
    <div className="charity-cause-custom-fields-inner">
      <label className="launch-field">
        <div className="launch-field-head">
          <span className="launch-field-label">Charity or cause name</span>
          <span className="launch-field-hint">Required</span>
        </div>
        <input
          value={charityName}
          onChange={(e) => onManualChange({ charityName: e.target.value })}
          className="launch-input"
          placeholder="Organization name"
        />
      </label>
      <label className="launch-field">
        <div className="launch-field-head">
          <span className="launch-field-label">Charity wallet</span>
          <span className="launch-field-hint">Required</span>
        </div>
        <input
          value={feeAddress}
          onChange={(e) => onManualChange({ feeAddress: e.target.value.trim() })}
          className={`launch-input ${feeAddress && !isEthAddress(feeAddress) ? "launch-input-invalid" : ""}`}
          placeholder="0x… verified charity wallet"
        />
      </label>
      <label className="launch-field">
        <div className="launch-field-head">
          <span className="launch-field-label">Charity website</span>
          <span className="launch-field-hint">Optional</span>
        </div>
        <input
          value={charityUrl}
          onChange={(e) => onManualChange({ charityUrl: e.target.value.trim() })}
          className="launch-input"
          placeholder="https://…"
        />
      </label>
    </div>
  );
}
