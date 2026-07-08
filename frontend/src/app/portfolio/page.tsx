"use client";

import { useAccount, useConnect, useReadContracts } from "wagmi";
import Link from "next/link";
import { formatEther } from "viem";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { WalletButton } from "@/components/WalletButton";
import { TokenAvatar } from "@/components/TokenAvatar";
import { useLaunches } from "@/hooks/useLaunches";
import { useMetadata } from "@/hooks/useMetadata";
import { ipfsToHttp } from "@/lib/metadata";
import { CONTRACTS } from "@/lib/chain";
import type { LaunchInfo } from "@/components/TrendingWheel";

const erc20BalanceAbi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;

function CreatedRow({ launch }: { launch: LaunchInfo }) {
  const meta = useMetadata(launch.metadataUri);
  const imageSrc = meta?.image ? ipfsToHttp(meta.image) : null;

  return (
    <Link href={`/token/${launch.token}`} className="feed-row no-underline">
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageSrc} alt="" className="feed-row-img" />
      ) : (
        <TokenAvatar symbol={launch.symbol} size={48} ring={false} className="feed-row-img !relative" />
      )}
      <div className="flex-1">
        <p className="font-semibold">${launch.symbol}</p>
        <p className="text-sm text-[var(--text-muted)]">{launch.name}</p>
      </div>
      <span className="tag tag-accent">Creator</span>
    </Link>
  );
}

function HoldingRow({
  launch,
  balance,
}: {
  launch: LaunchInfo;
  balance: bigint;
}) {
  const meta = useMetadata(launch.metadataUri);
  const imageSrc = meta?.image ? ipfsToHttp(meta.image) : null;
  const bal = Number(formatEther(balance));

  return (
    <Link href={`/token/${launch.token}`} className="feed-row no-underline">
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageSrc} alt="" className="feed-row-img" />
      ) : (
        <TokenAvatar symbol={launch.symbol} size={48} ring={false} className="feed-row-img !relative" />
      )}
      <div className="flex-1">
        <p className="font-semibold">${launch.symbol}</p>
        <p className="mono text-xs text-[var(--text-muted)]">{bal.toLocaleString(undefined, { maximumFractionDigits: 4 })} tokens</p>
      </div>
      <span className="tag">Holding</span>
    </Link>
  );
}

export default function PortfolioPage() {
  const { address, isConnected } = useAccount();
  const { launches, count, hasFactory } = useLaunches();

  const created = launches.filter(
    (l) => address && l.creator.toLowerCase() === address.toLowerCase(),
  );

  const balanceReads = useReadContracts({
    contracts: launches.map((l) => ({
      address: l.token,
      abi: erc20BalanceAbi,
      functionName: "balanceOf" as const,
      args: [address!] as const,
      chainId: 4663 as const,
    })),
    query: { enabled: !!address && launches.length > 0 },
  });

  const holdings = launches
    .map((launch, i) => {
      const bal = balanceReads.data?.[i]?.result as bigint | undefined;
      if (!bal || bal === BigInt(0)) return null;
      if (launch.creator.toLowerCase() === address?.toLowerCase()) return null;
      return { launch, balance: bal };
    })
    .filter((h): h is { launch: (typeof launches)[0]; balance: bigint } => !!h);

  return (
    <PageShell>
      <Header />
      <main className="container-main py-10 pb-20">
        <h1 className="hero-title !text-3xl sm:!text-4xl">Portfolio</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Tokens you launched and tokens you hold on-chain.</p>

        {!isConnected ? (
          <div className="card mt-10 p-12 text-center">
            <p className="text-lg font-medium">Connect wallet</p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Connect to see your launches and holdings.</p>
            <WalletButton className="btn-forge-primary btn-sm mt-6 mx-auto" />
          </div>
        ) : !hasFactory ? (
          <div className="card mt-10 p-12 text-center">
            <p className="text-lg font-medium">Not deployed</p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Deploy contracts first.</p>
            <Link href="/launch" className="btn-forge-primary mt-6 inline-flex">
              Open launch wizard
            </Link>
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            <section>
              <p className="label mb-3">Your launches ({created.length})</p>
              {created.length === 0 ? (
                <div className="card p-8 text-center">
                  <p className="text-[var(--text-muted)]">You haven&apos;t launched a token yet.</p>
                  <Link href="/launch" className="btn-forge-primary btn-sm mt-4 inline-flex">
                    Launch your first
                  </Link>
                </div>
              ) : (
                <div className="feed-list">
                  {created.map((launch) => (
                    <CreatedRow key={launch.token} launch={launch} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <p className="label mb-3">Your holdings ({holdings.length})</p>
              {holdings.length === 0 ? (
                <div className="card p-8 text-center">
                  <p className="text-[var(--text-muted)]">
                    {count === 0 ? "No tokens on the curve yet." : "No Furnace launch tokens in this wallet."}
                  </p>
                  <Link href="/" className="btn btn-outline btn-sm mt-4 inline-flex">
                    Explore
                  </Link>
                </div>
              ) : (
                <div className="feed-list">
                  {holdings.map(({ launch, balance }) => (
                    <HoldingRow key={launch.token} launch={launch} balance={balance} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      <SiteFooter />
    </PageShell>
  );
}
