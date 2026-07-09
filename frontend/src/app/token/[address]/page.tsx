"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useReadContract } from "wagmi";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { TokenPageHeader } from "@/components/TokenPageHeader";
import { TokenStatsGrid } from "@/components/TokenStatsGrid";
import { TokenTrade } from "@/components/TokenTrade";
import { InstantTokenTrade } from "@/components/InstantTokenTrade";
import { PriceChart } from "@/components/PriceChart";
import { DexScreenerChart } from "@/components/DexScreenerChart";
import { StakingPanel } from "@/components/StakingPanel";
import { CreatorFeesPanel } from "@/components/CreatorFeesPanel";
import { SplitClaimPanel } from "@/components/SplitClaimPanel";
import { CollectLpFeesPanel } from "@/components/CollectLpFeesPanel";
import { TokenExternalLinks } from "@/components/TokenExternalLinks";
import { TokenAggregatorLogoPanel } from "@/components/TokenAggregatorLogoPanel";
import { CharityPanel } from "@/components/CharityPanel";
import { isCharityLaunch } from "@/lib/charity";
import { formatEther } from "viem";
import { MigratePanel } from "@/components/MigratePanel";
import { CONTRACTS } from "@/lib/chain";
import { factoryAbi, curveAbi, erc20Abi, instantLauncherAbi } from "@/lib/abi";
import { ipfsToHttp } from "@/lib/metadata";
import { useMetadata } from "@/hooks/useMetadata";
import { findDemoToken, isDemoTokenSlug } from "@/lib/demoToken";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunchCount } from "@/hooks/useLaunches";
import { useDexMetrics } from "@/hooks/useDexMetrics";

function DemoTokenPage({ slug }: { slug: string }) {
  const demo = findDemoToken(slug)!;
  const mcapUsd = demo.mcap * 1000;

  return (
    <>
      <TokenPageHeader
        token={demo.token}
        symbol={demo.symbol}
        name={demo.name}
        creator={demo.creator}
        description={demo.description}
        profile={["Memecoin", "Growth", "Bluechip", "Custom"].indexOf(demo.profile)}
        feeDistribution={4}
        graduated={demo.graduated}
        socials={{
          twitter: demo.twitter,
          telegram: demo.telegram,
          website: demo.website,
        }}
        preview
      />

      <TokenStatsGrid
        symbol={demo.symbol}
        demo={{
          mcapUsd,
          volUsd: demo.vol * 1000,
          raisedUsd: demo.mcap * 1000 * (demo.progress / 100) * 0.3,
          balance: "0",
        }}
      />

      <div className="token-page-grid">
        <div className="token-page-main">
          <PriceChart symbol={demo.symbol} preview demoMcapUsd={mcapUsd} />
          <div className="token-page-info-card">
            <h3>Graduation path</h3>
            <p>
              Fair-launch curve starting near <strong>$4k</strong> market cap. Graduates near{" "}
              <strong>$44k</strong> into Uniswap V3 with <strong>LP locked forever</strong> — unruggable, and it
              keeps earning fees for the creator.
            </p>
          </div>
        </div>
        <div className="token-page-side">
          <TokenTrade
            curve={"0x0000000000000000000000000000000000000001"}
            token={"0x0000000000000000000000000000000000000002"}
            symbol={demo.symbol}
            preview
          />
        </div>
      </div>
    </>
  );
}

function CurveTokenView({ token, showPostLaunch }: { token: `0x${string}`; showPostLaunch?: boolean }) {
  const { data: launchId } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "tokenToLaunchId",
    args: [token],
    chainId: 4663,
    query: { enabled: !!CONTRACTS.factory && !!token },
  });

  const { data: launch } = useReadContract({
    address: CONTRACTS.factory,
    abi: factoryAbi,
    functionName: "getLaunch",
    args: launchId != null ? [launchId] : undefined,
    chainId: 4663,
    query: { enabled: launchId != null },
  });

  const { data: tokenName } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "name",
    chainId: 4663,
    query: { enabled: !!token },
  });

  const { data: tokenSymbol } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "symbol",
    chainId: 4663,
    query: { enabled: !!token },
  });

  const curve = launch?.curve as `0x${string}` | undefined;
  const meta = useMetadata(launch?.metadataUri ?? "");
  const name = (tokenName as string | undefined) ?? "";
  const symbol = (tokenSymbol as string | undefined) ?? "";
  const dexMap = useDexMetrics([token]);
  const dex = dexMap[token.toLowerCase()];

  const { data: stakingPool } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "stakingPool",
    chainId: 4663,
    query: { enabled: !!curve && launch?.feeDistribution === 0 },
  });

  const { data: graduated } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "graduated",
    chainId: 4663,
    query: { enabled: !!curve },
  });

  const { data: v3Pool } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "v3Pool",
    chainId: 4663,
    query: { enabled: !!curve && !!graduated },
  });

  const { data: curveState } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "curveState",
    chainId: 4663,
    query: { enabled: !!curve && !graduated },
  });

  const graduatedPool = (dex?.pairAddress ?? v3Pool) as `0x${string}` | undefined;
  const isCharity = isCharityLaunch(meta);
  const curveRaisedEth =
    curveState != null ? Number(formatEther((curveState as readonly [bigint, ...unknown[]])[0])) : undefined;

  if (!launch) {
    return (
      <main className="container-main py-24 text-center">
        <p className="text-muted">Token not found on Furnace.</p>
        <Link href="/" className="btn btn-outline btn-sm mt-4 inline-flex">
          Back to explore
        </Link>
      </main>
    );
  }

  const imageSrc = meta?.image ? ipfsToHttp(meta.image) : null;
  const bannerSrc = meta?.banner ? ipfsToHttp(meta.banner) : null;

  return (
    <>
      <TokenPageHeader
        token={token}
        symbol={symbol}
        name={name}
        creator={launch.creator}
        createdAt={launch.createdAt}
        imageUrl={imageSrc}
        dexImageUrl={dex?.imageUrl}
        bannerUrl={bannerSrc}
        description={meta?.description}
        profile={launch.profile}
        feeDistribution={launch.feeDistribution}
        graduated={graduated}
        socials={{
          twitter: meta?.twitter,
          telegram: meta?.telegram,
          discord: meta?.discord,
          github: meta?.github,
          gitbook: meta?.gitbook,
          website: meta?.website,
        }}
        feeRecipient={meta?.feeRecipient}
        charityName={meta?.charityName}
        isCharity={isCharity}
      />

      <TokenStatsGrid curve={curve} token={launch.token} symbol={symbol} dex={dex} />

      <div className="token-page-grid">
        <div className="token-page-main">
          {curve && !graduated && <PriceChart curve={curve} symbol={symbol} />}
          {graduated && <DexScreenerChart pair={dex?.pairAddress} symbol={symbol} />}
          {graduated && (
            <div className="token-page-info-card">
              <h3>{isCharity ? "Graduated — fees still flow to charity" : "Graduated to Uniswap V3"}</h3>
              <p>
                {isCharity
                  ? "Bonding curve complete. Liquidity is locked forever and keeps earning swap fees — the charity wallet receives its share on every collection, on-chain."
                  : "Bonding curve complete. Liquidity migrated and locked forever — it can't be pulled, but it keeps earning fees for the creator. Trade on Uniswap."}
              </p>
            </div>
          )}
          <MigratePanel curve={launch.curve} token={launch.token} />
          {launch.feeDistribution === 1 && !isCharity && <CreatorFeesPanel curve={launch.curve} />}
        </div>

        <div className="token-page-side">
          {isCharity && (
            <CharityPanel
              token={token}
              symbol={symbol}
              meta={meta}
              curve={curve}
              graduated={!!graduated}
              curveRaisedEth={curveRaisedEth}
            />
          )}
          <TokenAggregatorLogoPanel
            token={token}
            pool={graduatedPool}
            symbol={symbol}
            name={name}
            meta={meta}
            imageUrl={imageSrc}
            dex={dex}
            instant={false}
            showPostLaunch={showPostLaunch}
          />
          {!graduated && <TokenTrade curve={launch.curve} token={launch.token} symbol={symbol} />}
          {graduated && graduatedPool && (
            <InstantTokenTrade token={launch.token as `0x${string}`} pool={graduatedPool} symbol={symbol} />
          )}
          {graduated && <CollectLpFeesPanel token={launch.token as `0x${string}`} />}
          {launch.feeDistribution === 1 && <SplitClaimPanel curve={launch.curve} />}
          {launch.feeDistribution === 0 &&
            stakingPool &&
            stakingPool !== "0x0000000000000000000000000000000000000000" && (
              <StakingPanel stakingPool={stakingPool as `0x${string}`} token={launch.token} symbol={symbol} />
            )}
          <TokenExternalLinks token={token} />
        </div>
      </div>
    </>
  );
}

function InstantTokenView({ token, showPostLaunch }: { token: `0x${string}`; showPostLaunch?: boolean }) {
  const { data: launchId } = useReadContract({
    address: CONTRACTS.instantLauncher,
    abi: instantLauncherAbi,
    functionName: "tokenToLaunchId",
    args: [token],
    chainId: 4663,
    query: { enabled: !!CONTRACTS.instantLauncher && !!token },
  });

  const { data: launch } = useReadContract({
    address: CONTRACTS.instantLauncher,
    abi: instantLauncherAbi,
    functionName: "getLaunch",
    args: launchId != null ? [launchId] : undefined,
    chainId: 4663,
    query: { enabled: launchId != null },
  });

  const { data: tokenName } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "name",
    chainId: 4663,
    query: { enabled: !!token },
  });

  const { data: tokenSymbol } = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "symbol",
    chainId: 4663,
    query: { enabled: !!token },
  });

  const meta = useMetadata(launch?.metadataUri ?? "");
  const name = (tokenName as string | undefined) ?? "";
  const symbol = (tokenSymbol as string | undefined) ?? "";
  const dexMap = useDexMetrics([token]);
  const dex = dexMap[token.toLowerCase()];

  if (!launch) {
    return (
      <main className="container-main py-24 text-center">
        <p className="text-muted">Token not found on Foragepad.</p>
        <Link href="/" className="btn btn-outline btn-sm mt-4 inline-flex">
          Back to explore
        </Link>
      </main>
    );
  }

  const imageSrc = meta?.image ? ipfsToHttp(meta.image) : null;
  const bannerSrc = meta?.banner ? ipfsToHttp(meta.banner) : null;
  const isCharity = isCharityLaunch(meta);

  return (
    <>
      <TokenPageHeader
        token={token}
        symbol={symbol}
        name={name}
        creator={launch.creator}
        createdAt={launch.createdAt}
        imageUrl={imageSrc}
        dexImageUrl={dex?.imageUrl}
        bannerUrl={bannerSrc}
        description={meta?.description}
        profile={3}
        feeDistribution={4}
        charityName={meta?.charityName}
        isCharity={isCharity}
        socials={{
          twitter: meta?.twitter,
          telegram: meta?.telegram,
          discord: meta?.discord,
          github: meta?.github,
          gitbook: meta?.gitbook,
          website: meta?.website,
        }}
        feeRecipient={meta?.feeRecipient}
      />

      <TokenStatsGrid token={token} pool={launch.pool as `0x${string}`} symbol={symbol} instant dex={dex} />

      <div className="token-page-grid">
        <div className="token-page-main">
          <DexScreenerChart pair={dex?.pairAddress ?? (launch.pool as string)} symbol={symbol} />
          <div className="token-page-info-card">
            <h3>{isCharity ? "Charity token — live on Uniswap V3" : "Live on Uniswap V3"}</h3>
            <p>
              {isCharity
                ? "This charity launch trades on Uniswap V3 from block one. Swap fees route on-chain to the charity wallet — trade on Foragepad or any aggregator."
                : "This token launched straight into a Uniswap V3 pool — no bonding curve. It's tradeable right now on Foragepad, GMGN, wallets, and Dexscreener. Liquidity is locked forever (unruggable) and its swap fees are collectible, split between the creator and the protocol."}
            </p>
          </div>
          <CollectLpFeesPanel token={token} instant />
        </div>

        <div className="token-page-side">
          {isCharity && (
            <CharityPanel
              token={token}
              symbol={symbol}
              meta={meta}
              instantFeeRecipient={meta?.feeRecipient as `0x${string}` | undefined}
              instantCreatorShareBps={9000}
            />
          )}
          <TokenAggregatorLogoPanel
            token={token}
            pool={launch.pool as string}
            symbol={symbol}
            name={name}
            meta={meta}
            imageUrl={imageSrc}
            dex={dex}
            instant
            showPostLaunch={showPostLaunch}
          />
          <InstantTokenTrade token={token} pool={launch.pool as `0x${string}`} symbol={symbol} />
          <TokenExternalLinks token={token} pool={launch.pool as `0x${string}`} />
        </div>
      </div>
    </>
  );
}

function LiveTokenPage({ token, showPostLaunch }: { token: `0x${string}`; showPostLaunch?: boolean }) {
  const { data: isInstant, isLoading: instantLoading } = useReadContract({
    address: CONTRACTS.instantLauncher,
    abi: instantLauncherAbi,
    functionName: "hasPosition",
    args: [token],
    chainId: 4663,
    query: { enabled: !!CONTRACTS.instantLauncher && !!token },
  });

  // Wait for the instant-registry check before committing to a view, so a
  // pool token doesn't briefly flash the curve "not found" state.
  if (CONTRACTS.instantLauncher && instantLoading) {
    return (
      <main className="container-main py-24 text-center">
        <p className="text-muted">Loading token…</p>
      </main>
    );
  }

  return isInstant ? (
    <InstantTokenView token={token} showPostLaunch={showPostLaunch} />
  ) : (
    <CurveTokenView token={token} showPostLaunch={showPostLaunch} />
  );
}

export default function TokenPage() {
  return (
    <PageShell className="token-page-shell">
      <Header />
      <Suspense
        fallback={
          <main className="token-page container-main pb-12">
            <div className="py-24 text-center">
              <p className="text-muted">Loading token…</p>
            </div>
          </main>
        }
      >
        <TokenPageContent />
      </Suspense>
      <SiteFooter />
    </PageShell>
  );
}

function TokenPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const showPostLaunch = searchParams.get("launched") === "1";
  const raw = (params.address as string) ?? "";
  const slug = raw.toLowerCase();
  const { count } = useLaunchCount();
  const preview = isPreviewMode(count);
  const isDemo = isDemoTokenSlug(slug);
  const isLiveAddress = slug.startsWith("0x") && slug.length === 42;

  return (
    <main className="token-page container-main pb-12">
      {!CONTRACTS.factory && !isDemo ? (
        <div className="py-24 text-center">
          <p className="text-muted">Factory not deployed yet.</p>
          <p className="mt-2 text-sm text-muted">
            Try a preview token:{" "}
            <Link href="/token/demo-furnace" className="text-accent">
              /token/demo-furnace
            </Link>
          </p>
        </div>
      ) : isDemo || (preview && !isLiveAddress) ? (
        <DemoTokenPage slug={slug} />
      ) : isLiveAddress ? (
        <LiveTokenPage token={slug as `0x${string}`} showPostLaunch={showPostLaunch} />
      ) : (
        <div className="py-24 text-center">
          <p className="text-muted">Invalid token address.</p>
          <Link href="/" className="btn btn-outline btn-sm mt-4 inline-flex">
            Back
          </Link>
        </div>
      )}
    </main>
  );
}
