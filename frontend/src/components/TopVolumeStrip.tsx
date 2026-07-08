"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DEMO_LAUNCHES } from "@/lib/demo";
import { formatUsd } from "@/lib/market";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { formatEth } from "@/lib/format";
import { TokenAvatar } from "@/components/TokenAvatar";

export function TopVolumeStrip() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);

  const rows = useMemo(() => {
    if (preview) {
      return [...DEMO_LAUNCHES]
        .sort((a, b) => b.vol - a.vol)
        .slice(0, 3)
        .map((d) => ({
          key: d.token,
          href: null as string | null,
          symbol: d.symbol,
          mcap: formatUsd(d.mcap * 1000),
          vol: formatUsd(d.vol * 1000),
          sample: true,
        }));
    }

    return [...launches]
      .sort((a, b) => b.reserveEth - a.reserveEth)
      .slice(0, 3)
      .map((l) => ({
        key: l.token,
        href: `/token/${l.token}`,
        symbol: l.symbol,
        mcap: `${formatEth(l.mcapEth)} ETH`,
        vol: `${formatEth(l.reserveEth)} ETH`,
        sample: false,
      }));
  }, [preview, launches]);

  if (rows.length === 0) return null;

  return (
    <section className="top-volume-strip">
      <h2 className="top-volume-title">Top volume</h2>
      <div className="top-volume-table">
        <div className="top-volume-header">
          <span>Coin</span>
          <span>MCAP</span>
          <span>24H Vol</span>
        </div>
        {rows.map((row) => {
          const content = (
            <>
              <div className="top-volume-coin">
                <TokenAvatar symbol={row.symbol} size={36} />
                <span className="top-volume-ticker">${row.symbol}</span>
                {row.sample && <span className="sample-tag">Sample</span>}
              </div>
              <span className="mono top-volume-mcap">{row.mcap}</span>
              <span className="mono top-volume-vol">{row.vol}</span>
            </>
          );

          if (row.href) {
            return (
              <Link key={row.key} href={row.href} className="top-volume-row no-underline">
                {content}
              </Link>
            );
          }

          return (
            <div key={row.key} className="top-volume-row">
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}
