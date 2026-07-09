"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PostLaunchLogoModal } from "@/components/PostLaunchLogoModal";
import { TokenLogoCallout } from "@/components/TokenLogoCallout";
import type { TokenMetadata } from "@/lib/metadata";
import type { DexMetrics } from "@/lib/dexscreener";

type Props = {
  token: string;
  pool?: string;
  symbol: string;
  name: string;
  meta?: TokenMetadata | null;
  imageUrl?: string | null;
  dex?: DexMetrics;
  instant?: boolean;
  /** Set when redirected from launch wizard (?launched=1) */
  showPostLaunch?: boolean;
};

export function TokenAggregatorLogoPanel({
  token,
  pool,
  symbol,
  name,
  meta,
  imageUrl,
  dex,
  instant = true,
  showPostLaunch = false,
}: Props) {
  const router = useRouter();
  const hasLogo = Boolean(dex?.imageUrl);
  const [modalOpen, setModalOpen] = useState(showPostLaunch);

  useEffect(() => {
    if (showPostLaunch) setModalOpen(true);
  }, [showPostLaunch]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    if (showPostLaunch) {
      router.replace(`/token/${token}`, { scroll: false });
    }
  }, [router, showPostLaunch, token]);

  if (hasLogo && !showPostLaunch) return null;

  return (
    <>
      <PostLaunchLogoModal
        token={token}
        pool={pool ?? dex?.pairAddress}
        symbol={symbol}
        name={name}
        meta={meta}
        imageUrl={imageUrl}
        hasLogo={hasLogo}
        open={modalOpen}
        instant={instant}
        onClose={closeModal}
      />
      {!hasLogo && (
        <TokenLogoCallout
          token={token}
          pool={pool ?? dex?.pairAddress}
          symbol={symbol}
          name={name}
          meta={meta}
          imageUrl={imageUrl}
          hasLogo={hasLogo}
          prominent
        />
      )}
    </>
  );
}
