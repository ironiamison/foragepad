"use client";

import { LaunchFormState } from "@/lib/types";
import { TokenAvatar } from "@/components/TokenAvatar";

export function PreviewCard({ form }: { form: LaunchFormState }) {
  const ticker = form.symbol ? `$${form.symbol.toUpperCase()}` : "$TICKER";
  const title = form.name || "Untitled";

  return (
    <div className="card overflow-hidden">
      <div
        className="token-card-banner !h-20"
        style={
          form.bannerUrl
            ? {
                backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.85)), url(${form.bannerUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {
                background: "linear-gradient(135deg, rgba(249,115,22,0.15) 0%, var(--surface) 60%)",
              }
        }
      />
      <div className="p-5 pt-0">
        <div className="-mt-8 mb-3">
          {form.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.imageUrl}
              alt=""
              className="token-card-avatar !h-16 !w-16 !rounded-xl !border-[3px]"
            />
          ) : (
            <TokenAvatar
              symbol={form.symbol || "TK"}
              size={64}
              className="token-card-avatar !h-16 !w-16 !rounded-xl !border-[3px] !border-[var(--surface)]"
            />
          )}
        </div>

        <p className="text-xl font-semibold tracking-tight">{ticker}</p>
        <p className="text-sm text-muted">{title}</p>

        {form.description && (
          <p className="mt-2 line-clamp-3 text-xs text-secondary leading-relaxed">{form.description}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="tag tag-accent">{form.profile}</span>
          <span className="tag">{form.feeDistribution}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
            <p className="label mb-0.5 !text-[10px]">Start mcap</p>
            <p className="mono font-medium">${form.startingMcap.toLocaleString()}</p>
          </div>
          <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
            <p className="label mb-0.5 !text-[10px]">Graduation</p>
            <p className="mono font-medium">${form.graduationMcap.toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>Curve progress</span>
            <span className="mono">Preview</span>
          </div>
          <div className="progress">
            <div className="progress-bar w-[18%]" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-xs">
          <span className="text-muted">Robinhood Chain</span>
          <span className="text-accent">Free launch</span>
        </div>
      </div>
    </div>
  );
}
