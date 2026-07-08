"use client";

import { useCallback, useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { formatEther } from "viem";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { WalletButton } from "@/components/WalletButton";

type Me =
  | { authenticated: false; configured: boolean }
  | {
      authenticated: true;
      configured: true;
      provider: "github" | "twitter";
      handle: string;
      managedAddress: string | null;
    };

type ScanItem = { token: string; splitter: string; symbol: string; amount: string };
type Scan = { managed: string; items: ScanItem[]; managedEthBalance: string };

const ERROR_COPY: Record<string, string> = {
  oauth_state: "Login session expired. Please try again.",
  not_configured: "Social login isn't fully configured yet.",
  oauth_token: "GitHub sign-in failed. Please try again.",
  oauth_user: "Couldn't read your GitHub account. Please try again.",
  oauth_failed: "Something went wrong signing in. Please try again.",
};

export default function ClaimPage() {
  const { address, isConnected } = useAccount();
  const [me, setMe] = useState<Me | null>(null);
  const [scan, setScan] = useState<Scan | null>(null);
  const [scanning, setScanning] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err) setError(ERROR_COPY[err] ?? "Sign-in failed. Please try again.");
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data: Me) => setMe(data))
      .catch(() => setMe({ authenticated: false, configured: false }));
  }, []);

  const runScan = useCallback(async () => {
    setScanning(true);
    setError(null);
    try {
      const res = await fetch("/api/claim/scan");
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Couldn't scan for rewards.");
        setScan(null);
        return;
      }
      setScan((await res.json()) as Scan);
    } catch {
      setError("Couldn't scan for rewards.");
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    if (me?.authenticated) runScan();
  }, [me, runScan]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe({ authenticated: false, configured: true });
    setScan(null);
  };

  const sweep = async () => {
    if (!isConnected || !address || !scan) return;
    setSweeping(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/claim/sweep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: address,
          splitters: scan.items.map((i) => i.splitter),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; sent?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Claim failed. Please try again.");
        return;
      }
      const sent = data.sent ? Number(formatEther(BigInt(data.sent))) : 0;
      setResult(
        sent > 0
          ? `Sent ${sent.toFixed(6)} ETH to your wallet.`
          : "Nothing new to claim right now.",
      );
      await runScan();
    } catch {
      setError("Claim failed. Please try again.");
    } finally {
      setSweeping(false);
    }
  };

  const totalClaimable = scan
    ? scan.items.reduce((sum, i) => sum + BigInt(i.amount), BigInt(0)) + BigInt(scan.managedEthBalance)
    : BigInt(0);

  return (
    <PageShell>
      <Header />
      <main className="container-main mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold fire-text">Claim your rewards</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Creators can route trading fees to your X or GitHub handle. We hold those rewards in a wallet
          reserved for your handle — log in to prove it&apos;s you, then sweep everything to your own wallet.
        </p>

        {error && (
          <div className="glass-card mt-6 border-red-500/25 p-4 text-sm text-red-300">{error}</div>
        )}

        {me === null && <p className="mt-8 text-sm text-[var(--text-muted)]">Loading…</p>}

        {me && !me.authenticated && (
          <div className="glass-card mt-6 p-6">
            {me.configured ? (
              <>
                <h2 className="font-display font-bold">Step 1 · Prove your handle</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Sign in with the account creators routed rewards to.
                </p>
                <a href="/api/auth/github/login" className="btn-primary mt-4 inline-flex text-sm">
                  Continue with GitHub
                </a>
              </>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Social login isn&apos;t enabled on this deployment yet. Once configured, you&apos;ll be able
                to log in with GitHub and claim rewards routed to your handle.
              </p>
            )}
          </div>
        )}

        {me && me.authenticated && (
          <div className="mt-6 space-y-5">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    Signed in as {me.provider === "github" ? "GitHub" : "X"}
                  </p>
                  <p className="font-display text-lg font-bold">@{me.handle}</p>
                </div>
                <button type="button" onClick={logout} className="btn btn-outline btn-sm">
                  Log out
                </button>
              </div>
              {me.managedAddress && (
                <p className="mono mt-3 text-xs text-[var(--text-muted)]">
                  Reserved wallet: {me.managedAddress.slice(0, 10)}…{me.managedAddress.slice(-6)}
                </p>
              )}
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold">Step 2 · Your wallet</h2>
                <WalletButton />
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Connect the wallet you want your rewards sent to.
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold">Step 3 · Claim</h2>
                <button
                  type="button"
                  onClick={runScan}
                  disabled={scanning}
                  className="btn btn-outline btn-sm"
                >
                  {scanning ? "Scanning…" : "Refresh"}
                </button>
              </div>

              <p className="font-mono mt-4 text-3xl font-bold fire-text">
                {Number(formatEther(totalClaimable)).toFixed(6)} ETH
              </p>
              <p className="text-xs text-[var(--text-muted)]">Total claimable across all tokens</p>

              {scan && scan.items.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {scan.items.map((i) => (
                    <li
                      key={i.splitter}
                      className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
                    >
                      <span className="mono">
                        {i.symbol ? `$${i.symbol}` : `${i.token.slice(0, 6)}…${i.token.slice(-4)}`}
                      </span>
                      <span className="mono">{Number(formatEther(BigInt(i.amount))).toFixed(6)} ETH</span>
                    </li>
                  ))}
                </ul>
              )}

              {scan && scan.items.length === 0 && Number(scan.managedEthBalance) === 0 && (
                <p className="mt-4 text-sm text-[var(--text-muted)]">
                  No rewards found yet. When a creator routes fees to @{me.handle}, they&apos;ll show up here.
                </p>
              )}

              <button
                type="button"
                onClick={sweep}
                disabled={!isConnected || sweeping || totalClaimable === BigInt(0)}
                className="btn-primary mt-5 w-full text-sm"
              >
                {!isConnected
                  ? "Connect a wallet first"
                  : sweeping
                    ? "Claiming…"
                    : "Claim to my wallet"}
              </button>

              {result && <p className="mt-3 text-sm text-[var(--ember)]">{result}</p>}
            </div>
          </div>
        )}
      </main>
    </PageShell>
  );
}
