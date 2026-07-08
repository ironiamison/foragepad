"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "furnace-terms-v1";

export function TermsGate() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="terms-gate-backdrop" role="dialog" aria-modal aria-labelledby="terms-gate-title">
      <div className="terms-gate-card">
        <h2 id="terms-gate-title" className="terms-gate-title">
          Welcome to The Furnace
        </h2>
        <ul className="terms-gate-list">
          <li>
            The Furnace powers instant, permissionless launches on Robinhood Chain — deploy, trade, and
            build communities in minutes.
          </li>
          <li>
            Creators can route fees to verified socials like Twitter, GitHub, Telegram, or a custom wallet
            to fund teams and contributors.
          </li>
          <li>Onboarding trades fuel $FURNACE buybacks and burns to align the protocol with builders.</li>
          <li>Tokens are created by users. Nothing listed is endorsed or financial advice.</li>
          <li>Market data may lag on-chain state until a full indexer is live.</li>
        </ul>
        <button type="button" className="terms-gate-btn" onClick={accept}>
          I understand — enter The Furnace
        </button>
      </div>
    </div>
  );
}
