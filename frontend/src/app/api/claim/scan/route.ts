import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { robinhoodChain } from "@/lib/chain";
import { curveAbi, erc20Abi, factoryAbi, splitterAbi } from "@/lib/abi";
import { SESSION_COOKIE, verifySession } from "@/lib/server/session";
import { deriveManagedAddress, isManagedConfigured } from "@/lib/server/managedWallet";

export const runtime = "nodejs";

const MAX_SCAN = 500;

function factoryAddress(): `0x${string}` | undefined {
  const t = process.env.NEXT_PUBLIC_FACTORY_ADDRESS?.trim();
  return t && /^0x[0-9a-fA-F]{40}$/.test(t) ? (t as `0x${string}`) : undefined;
}

export async function GET(req: NextRequest) {
  const session = verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!isManagedConfigured()) {
    return NextResponse.json({ error: "Managed wallets are not configured" }, { status: 503 });
  }
  const factory = factoryAddress();
  if (!factory) return NextResponse.json({ error: "Factory not configured" }, { status: 503 });

  const managed = deriveManagedAddress(session.provider, session.handle);
  const client = createPublicClient({ chain: robinhoodChain, transport: http() });

  let total = 0;
  try {
    total = Number(
      await client.readContract({ address: factory, abi: factoryAbi, functionName: "launchCount" }),
    );
  } catch {
    return NextResponse.json({ error: "Could not read launches" }, { status: 502 });
  }

  const stop = Math.max(0, total - MAX_SCAN);
  const items: { token: string; splitter: string; symbol: string; amount: string }[] = [];

  for (let id = total - 1; id >= stop; id--) {
    try {
      const launch = (await client.readContract({
        address: factory,
        abi: factoryAbi,
        functionName: "getLaunch",
        args: [BigInt(id)],
      })) as { token: `0x${string}`; curve: `0x${string}` };

      const splitter = (await client.readContract({
        address: launch.curve,
        abi: curveAbi,
        functionName: "feeRecipient",
      })) as `0x${string}`;

      const amount = (await client
        .readContract({
          address: splitter,
          abi: splitterAbi,
          functionName: "balances",
          args: [managed],
        })
        .catch(() => BigInt(0))) as bigint;

      if (amount > BigInt(0)) {
        let symbol = "";
        try {
          symbol = (await client.readContract({
            address: launch.token,
            abi: erc20Abi,
            functionName: "symbol",
          })) as string;
        } catch {
          /* optional */
        }
        items.push({ token: launch.token, splitter, symbol, amount: amount.toString() });
      }
    } catch {
      /* skip unreadable launch */
    }
  }

  let managedEthBalance = "0";
  try {
    managedEthBalance = (await client.getBalance({ address: managed })).toString();
  } catch {
    /* ignore */
  }

  return NextResponse.json({ managed, items, managedEthBalance });
}
