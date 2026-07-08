"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useReadContract } from "wagmi";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { TokenPageHeader } from "@/components/TokenPageHeader";
import { TokenStatsGrid } from "@/components/TokenStatsGrid";
import { TokenTrade } from "@/components/TokenTrade";
import { PriceChart } from "@/components/PriceChart";
import { StakingPanel } from "@/components/StakingPanel";
import { CreatorFeesPanel } from "@/components/CreatorFeesPanel";
import { SplitClaimPanel } from "@/components/SplitClaimPanel";
import { CollectLpFeesPanel } from "@/components/CollectLpFeesPanel";
import { TokenExternalLinks } from "@/components/TokenExternalLinks";
import { MigratePanel } from "@/components/MigratePanel";
import { CONTRACTS } from "@/lib/chain";
import { factoryAbi, curveAbi, erc20Abi } from "@/lib/abi";
import { ipfsToHttp } from "@/lib/metadata";
import { useMetadata } from "@/hooks/useMetadata";
import { findDemoToken, isDemoTokenSlug } from "@/lib/demoToken";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunchCount } from "@/hooks/useLaunches";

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

function LiveTokenPage({ token }: { token: `0x${string}` }) {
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
      />

      <TokenStatsGrid curve={curve} token={launch.token} symbol={symbol} />

      <div className="token-page-grid">
        <div className="token-page-main">
          {curve && !graduated && <PriceChart curve={curve} symbol={symbol} />}
          {graduated && (
            <div className="token-page-info-card">
              <h3>Graduated to Uniswap V3</h3>
              <p>
                Bonding curve complete. Liquidity migrated and locked forever — it can&apos;t be pulled, but it keeps
                earning fees for the creator. Trade on Uniswap.
              </p>
            </div>
          )}
          <MigratePanel curve={launch.curve} token={launch.token} />
          {launch.feeDistribution === 1 && <CreatorFeesPanel curve={launch.curve} />}
        </div>

        <div className="token-page-side">
          {!graduated && <TokenTrade curve={launch.curve} token={launch.token} symbol={symbol} />}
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

export default function TokenPage() {
  const params = useParams();
  const raw = (params.address as string) ?? "";
  const slug = raw.toLowerCase();
  const { count } = useLaunchCount();
  const preview = isPreviewMode(count);
  const isDemo = isDemoTokenSlug(slug);
  const isLiveAddress = slug.startsWith("0x") && slug.length === 42;

  return (
    <PageShell className="token-page-shell">
      <Header />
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
          <LiveTokenPage token={slug as `0x${string}`} />
        ) : (
          <div className="py-24 text-center">
            <p className="text-muted">Invalid token address.</p>
            <Link href="/" className="btn btn-outline btn-sm mt-4 inline-flex">
              Back
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </PageShell>
  );
}
