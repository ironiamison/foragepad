import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, createWalletClient, http, parseEther } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { robinhoodChain } from "@/lib/chain";
import { vaultAbi, instantLauncherAbi } from "@/lib/abi";

export const runtime = "nodejs";

/**
 * Full $FURNACE flywheel cron:
 * 1. Permissionlessly collect LP swap fees from every instant-pool token
 *    (protocol share lands in the BuybackVault when the launcher uses it as treasury)
 * 2. Market-buy + burn $FURNACE with any ETH sitting in the vault
 */

const MAX_BUYBACK_RUNS = 5;

function cleanAddress(v: string | undefined): `0x${string}` | undefined {
  const t = v?.trim();
  return t && /^0x[0-9a-fA-F]{40}$/.test(t) ? (t as `0x${string}`) : undefined;
}

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

async function handle(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vault = cleanAddress(process.env.NEXT_PUBLIC_VAULT_ADDRESS);
  const launcher = cleanAddress(process.env.NEXT_PUBLIC_INSTANT_LAUNCHER_ADDRESS);
  const legacyLauncher = cleanAddress(process.env.LEGACY_INSTANT_LAUNCHER_ADDRESS);

  if (!vault) {
    return NextResponse.json({ error: "Vault not configured" }, { status: 503 });
  }

  const keyRaw = process.env.BUYBACK_KEEPER_KEY?.trim();
  if (!keyRaw) {
    return NextResponse.json({ error: "Flywheel keeper is not configured" }, { status: 503 });
  }

  const keeper = privateKeyToAccount((keyRaw.startsWith("0x") ? keyRaw : `0x${keyRaw}`) as `0x${string}`);
  const publicClient = createPublicClient({ chain: robinhoodChain, transport: http() });
  const wallet = createWalletClient({ account: keeper, chain: robinhoodChain, transport: http() });

  const feeResults: { launcher: string; collected: string[]; errors: string[] }[] = [];
  const launchers = [launcher, legacyLauncher].filter(
    (a, i, arr): a is `0x${string}` => !!a && arr.indexOf(a) === i,
  );

  for (const addr of launchers) {
    const collected: string[] = [];
    const errors: string[] = [];

    let count = BigInt(0);
    try {
      count = (await publicClient.readContract({
        address: addr,
        abi: instantLauncherAbi,
        functionName: "launchCount",
      })) as bigint;
    } catch {
      feeResults.push({ launcher: addr, collected, errors: ["launchCount unreadable"] });
      continue;
    }

    for (let id = BigInt(0); id < count; id++) {
      let token: `0x${string}` | undefined;
      try {
        const launch = (await publicClient.readContract({
          address: addr,
          abi: instantLauncherAbi,
          functionName: "getLaunch",
          args: [id],
        })) as { token: `0x${string}` };

        token = launch.token;
        const hasPos = (await publicClient.readContract({
          address: addr,
          abi: instantLauncherAbi,
          functionName: "hasPosition",
          args: [token],
        })) as boolean;
        if (!hasPos) continue;

        const hash = await wallet.writeContract({
          address: addr,
          abi: instantLauncherAbi,
          functionName: "collectForToken",
          args: [token],
        });
        await publicClient.waitForTransactionReceipt({ hash });
        collected.push(token);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "collect failed";
        errors.push(token ? `${token}: ${msg}` : msg);
      }
    }

    feeResults.push({ launcher: addr, collected, errors });
  }

  const dust = parseEther("0.0005");
  const buybackTxs: string[] = [];
  let buybackError: string | undefined;

  try {
    for (let i = 0; i < MAX_BUYBACK_RUNS; i++) {
      const balance = await publicClient.getBalance({ address: vault });
      if (balance <= dust) break;

      const hash = await wallet.writeContract({
        address: vault,
        abi: vaultAbi,
        functionName: "executeBuybackAll",
        args: [BigInt(0)],
      });
      await publicClient.waitForTransactionReceipt({ hash });
      buybackTxs.push(hash);
    }
  } catch (err) {
    buybackError = err instanceof Error ? err.message : "Buyback failed";
  }

  const ok = !buybackError || buybackTxs.length > 0 || feeResults.some((r) => r.collected.length > 0);

  return NextResponse.json({
    ok,
    fees: feeResults,
    buybacks: buybackTxs,
    buybackError,
  });
}

export async function GET(req: NextRequest) {
  return handle(req);
}

export async function POST(req: NextRequest) {
  return handle(req);
}
