import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, createWalletClient, http, isAddress, parseEther } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { robinhoodChain } from "@/lib/chain";
import { splitterAbi } from "@/lib/abi";
import { SESSION_COOKIE, verifySession } from "@/lib/server/session";
import { deriveManagedAccount, isManagedConfigured } from "@/lib/server/managedWallet";

export const runtime = "nodejs";

/**
 * Sweeps a social recipient's managed-wallet rewards to a wallet they own.
 *
 * Flow (custodial, server-signed):
 *  1. A gas sponsor tops up the managed wallet so it can pay for txs.
 *  2. The managed wallet calls claim() on each fee splitter it's owed by.
 *  3. The managed wallet forwards its ETH balance to the user's destination.
 */
export async function POST(req: NextRequest) {
  const session = verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!isManagedConfigured()) {
    return NextResponse.json({ error: "Managed wallets are not configured" }, { status: 503 });
  }

  const sponsorKeyRaw = process.env.GAS_SPONSOR_KEY?.trim();
  if (!sponsorKeyRaw) {
    return NextResponse.json({ error: "Gas sponsor is not configured" }, { status: 503 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    destination?: string;
    splitters?: string[];
  };
  const destination = body.destination?.trim();
  if (!destination || !isAddress(destination)) {
    return NextResponse.json({ error: "Invalid destination wallet" }, { status: 400 });
  }
  const splitters = (body.splitters ?? [])
    .map((s) => s?.trim())
    .filter((s): s is string => Boolean(s) && isAddress(s)) as `0x${string}`[];

  const managed = deriveManagedAccount(session.provider, session.handle);
  const sponsor = privateKeyToAccount(
    (sponsorKeyRaw.startsWith("0x") ? sponsorKeyRaw : `0x${sponsorKeyRaw}`) as `0x${string}`,
  );

  const publicClient = createPublicClient({ chain: robinhoodChain, transport: http() });
  const managedWallet = createWalletClient({ account: managed, chain: robinhoodChain, transport: http() });
  const sponsorWallet = createWalletClient({ account: sponsor, chain: robinhoodChain, transport: http() });

  const txs: string[] = [];

  try {
    // 1. Fund gas for the managed wallet.
    const stipend = parseEther("0.0015");
    const fundHash = await sponsorWallet.sendTransaction({ to: managed.address, value: stipend });
    await publicClient.waitForTransactionReceipt({ hash: fundHash });
    txs.push(fundHash);

    // 2. Pull each owed balance into the managed wallet.
    for (const splitter of splitters) {
      try {
        const hash = await managedWallet.writeContract({
          address: splitter,
          abi: splitterAbi,
          functionName: "claim",
        });
        await publicClient.waitForTransactionReceipt({ hash });
        txs.push(hash);
      } catch {
        /* skip a splitter that reverts (e.g. nothing to claim) */
      }
    }

    // 3. Forward everything (minus a small gas reserve) to the user.
    const balance = await publicClient.getBalance({ address: managed.address });
    const gasPrice = await publicClient.getGasPrice();
    const reserve = gasPrice * BigInt(21000) * BigInt(3);
    if (balance > reserve) {
      const value = balance - reserve;
      const sendHash = await managedWallet.sendTransaction({
        to: destination as `0x${string}`,
        value,
      });
      await publicClient.waitForTransactionReceipt({ hash: sendHash });
      txs.push(sendHash);
      return NextResponse.json({ ok: true, txs, destination, sent: value.toString() });
    }

    return NextResponse.json({
      ok: true,
      txs,
      destination,
      sent: "0",
      note: "No claimable balance was available to forward.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sweep failed", txs },
      { status: 500 },
    );
  }
}
