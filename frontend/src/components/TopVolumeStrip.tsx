"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DEMO_LAUNCHES } from "@/lib/demo";
import { formatUsd, launchMcapUsd, launchLiquidityUsd } from "@/lib/market";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { useEthUsd } from "@/hooks/useEthUsd";
import { useMetadata } from "@/hooks/useMetadata";
import { useResolvedImage } from "@/hooks/useTokenImage";
import { ipfsToHttp } from "@/lib/metadata";
import { TokenAvatar } from "@/components/TokenAvatar";

function VolumeAvatar({
  symbol,
  metadataUri,
  dexImageUrl,
}: {
  symbol: string;
  metadataUri?: string;
  dexImageUrl?: string;
}) {
  const meta = useMetadata(metadataUri ?? "");
  const imageUrl = useResolvedImage(meta?.image ? ipfsToHttp(meta.image) : null, dexImageUrl);
  return <TokenAvatar symbol={symbol} size={36} imageUrl={imageUrl} />;
}

export function TopVolumeStrip() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);
  const ethUsd = useEthUsd();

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
          metadataUri: undefined as string | undefined,
          dexImageUrl: undefined as string | undefined,
          sample: true,
        }));
    }

    const volOf = (l: (typeof launches)[number]) =>
      l.dex ? l.dex.volume24hUsd : launchLiquidityUsd(l, ethUsd);

    return [...launches]
      .sort((a, b) => volOf(b) - volOf(a))
      .slice(0, 3)
      .map((l) => ({
        key: l.token,
        href: `/token/${l.token}`,
        symbol: l.symbol,
        mcap: formatUsd(launchMcapUsd(l, ethUsd)),
        vol: formatUsd(volOf(l)),
        metadataUri: l.metadataUri,
        dexImageUrl: l.dex?.imageUrl,
        sample: false,
      }));
  }, [preview, launches, ethUsd]);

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
                <VolumeAvatar symbol={row.symbol} metadataUri={row.metadataUri} dexImageUrl={row.dexImageUrl} />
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
