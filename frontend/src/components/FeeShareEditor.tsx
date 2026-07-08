"use client";

import { useState } from "react";
import { isAddress } from "viem";
import {
  type FeeShareProvider,
  type FeeShareRecipient,
  FEE_SHARE_PROVIDER_LABELS,
  creatorFeeShareBps,
  feeShareTotalBps,
  newFeeShareRecipient,
  normalizeUsername,
} from "@/lib/feeShare";

type Props = {
  recipients: FeeShareRecipient[];
  onChange: (recipients: FeeShareRecipient[]) => void;
};

export function FeeShareEditor({ recipients, onChange }: Props) {
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const total = feeShareTotalBps(recipients);
  const creatorBps = creatorFeeShareBps(recipients);
  const overAllocated = total > 10_000;

  const patch = (id: string, partial: Partial<FeeShareRecipient>) => {
    onChange(recipients.map((r) => (r.id === id ? { ...r, ...partial } : r)));
  };

  const remove = (id: string) => {
    onChange(recipients.filter((r) => r.id !== id));
  };

  const resolve = async (row: FeeShareRecipient) => {
    const username = normalizeUsername(row.provider, row.username);
    if (!username) return;

    if (row.provider === "wallet") {
      if (!isAddress(username)) {
        patch(row.id, { wallet: undefined, verified: false, managed: false });
        return;
      }
      patch(row.id, { username, wallet: username, verified: true, managed: false });
      return;
    }

    setResolvingId(row.id);
    try {
      const res = await fetch(
        `/api/fee-recipient/resolve?provider=${row.provider}&username=${encodeURIComponent(username)}`,
      );
      const data = (await res.json()) as {
        wallet?: string | null;
        managed?: boolean;
        verified?: boolean;
        message?: string;
      };
      patch(row.id, {
        username,
        wallet: data.wallet ?? undefined,
        verified: data.verified ?? false,
        managed: data.managed ?? false,
      });
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="fee-share-editor">
      <div className="fee-share-head">
        <div>
          <p className="launch-field-label">Split creator fees</p>
          <p className="fee-share-hint">
            Route part of your trading fees to an X or GitHub handle, or any wallet. For a social handle we
            reserve a managed wallet automatically — the owner claims it anytime by logging in with that
            account at <span className="mono">/claim</span>. No wallet needed up front.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm shrink-0"
          onClick={() => onChange([...recipients, newFeeShareRecipient()])}
          disabled={recipients.length >= 8}
        >
          Add recipient
        </button>
      </div>

      {recipients.length === 0 ? (
        <p className="fee-share-empty">You receive 100% of creator fees. Add recipients to share.</p>
      ) : (
        <ul className="fee-share-list">
          {recipients.map((row) => (
            <li key={row.id} className="fee-share-row">
              <select
                className="launch-input fee-share-provider"
                value={row.provider}
                onChange={(e) =>
                  patch(row.id, {
                    provider: e.target.value as FeeShareProvider,
                    username: "",
                    wallet: undefined,
                    verified: false,
                    managed: false,
                  })
                }
              >
                {(Object.keys(FEE_SHARE_PROVIDER_LABELS) as FeeShareProvider[]).map((p) => (
                  <option key={p} value={p}>
                    {FEE_SHARE_PROVIDER_LABELS[p]}
                  </option>
                ))}
              </select>

              <input
                className="launch-input fee-share-username"
                value={row.username}
                onChange={(e) =>
                  patch(row.id, {
                    username: e.target.value,
                    wallet: undefined,
                    verified: false,
                    managed: false,
                  })
                }
                onBlur={() => {
                  if (row.username.trim() && !row.wallet) resolve(row);
                }}
                placeholder={
                  row.provider === "wallet" ? "0x…" : row.provider === "github" ? "octocat" : "handle"
                }
              />

              <div className="fee-share-bps">
                <input
                  type="number"
                  min={1}
                  max={10000}
                  step={100}
                  className="launch-input"
                  value={row.bps}
                  onChange={(e) => patch(row.id, { bps: Number(e.target.value) || 0 })}
                />
                <span className="fee-share-bps-suffix">bps</span>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm fee-share-resolve"
                disabled={resolvingId === row.id || !row.username.trim()}
                onClick={() => resolve(row)}
              >
                {resolvingId === row.id ? "…" : row.wallet ? "Linked" : "Link"}
              </button>

              <button
                type="button"
                className="fee-share-remove"
                onClick={() => remove(row.id)}
                aria-label="Remove recipient"
              >
                ×
              </button>

              {row.wallet && (
                <p className="fee-share-resolved mono">
                  → {row.wallet.slice(0, 6)}…{row.wallet.slice(-4)}
                  {row.managed ? (
                    <span className="fee-share-verified">Managed · claimable</span>
                  ) : (
                    row.verified && <span className="fee-share-verified">Wallet</span>
                  )}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className={`fee-share-totals ${overAllocated ? "fee-share-totals-error" : ""}`}>
        <span>Recipients: {(total / 100).toFixed(1)}%</span>
        <span>You (creator): {(creatorBps / 100).toFixed(1)}%</span>
        {overAllocated && <span className="fee-share-over">Total cannot exceed 100%</span>}
      </div>
    </div>
  );
}
