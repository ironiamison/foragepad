import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, createWalletClient, http, parseEther } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { robinhoodChain } from "@/lib/chain";
import { vaultAbi } from "@/lib/abi";

export const runtime = "nodejs";

/**
 * Automated $FURNACE buyback runner.
 *
 * Designed to be called on a schedule (Vercel Cron) so the burn flywheel runs
 * without anyone leaving Forgepad. It signs `executeBuybackAll` with a keeper
 * key and drains the vault in `maxChunk`-sized slices (which cap slippage).
 *
 * Auth: if CRON_SECRET is set, requests must send `Authorization: Bearer <secret>`.
 * Vercel Cron injects this header automatically when CRON_SECRET is configured.
 */

const MAX_RUNS_PER_INVOCATION = 5;

function vaultAddress(): `0x${string}` | undefined {
  const t = process.env.NEXT_PUBLIC_VAULT_ADDRESS?.trim();
  return t && /^0x[0-9a-fA-F]{40}$/.test(t) ? (t as `0x${string}`) : undefined;
}

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return true; // no secret configured → open (dev)
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

async function handle(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vault = vaultAddress();
  if (!vault) {
    return NextResponse.json({ error: "Vault not configured" }, { status: 503 });
  }

  const keyRaw = process.env.BUYBACK_KEEPER_KEY?.trim();
  if (!keyRaw) {
    return NextResponse.json({ error: "Buyback keeper is not configured" }, { status: 503 });
  }

  const keeper = privateKeyToAccount((keyRaw.startsWith("0x") ? keyRaw : `0x${keyRaw}`) as `0x${string}`);
  const publicClient = createPublicClient({ chain: robinhoodChain, transport: http() });
  const wallet = createWalletClient({ account: keeper, chain: robinhoodChain, transport: http() });

  const dust = parseEther("0.0005");
  const txs: string[] = [];

  try {
    for (let i = 0; i < MAX_RUNS_PER_INVOCATION; i++) {
      const balance = await publicClient.getBalance({ address: vault });
      if (balance <= dust) break;

      const hash = await wallet.writeContract({
        address: vault,
        abi: vaultAbi,
        functionName: "executeBuybackAll",
        args: [BigInt(0)],
      });
      await publicClient.waitForTransactionReceipt({ hash });
      txs.push(hash);
    }
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        txs,
        error: err instanceof Error ? err.message : "Buyback failed",
        hint: "A $FURNACE/ETH pool needs liquidity before buybacks can execute.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, runs: txs.length, txs });
}

export async function GET(req: NextRequest) {
  return handle(req);
}

export async function POST(req: NextRequest) {
  return handle(req);
}
