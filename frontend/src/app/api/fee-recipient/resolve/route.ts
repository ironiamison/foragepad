import { NextRequest, NextResponse } from "next/server";
import { isAddress } from "viem";
import { deriveManagedAddress, isManagedConfigured } from "@/lib/server/managedWallet";

export const runtime = "nodejs";

type Provider = "twitter" | "github" | "wallet";

/**
 * Resolves a fee recipient identity to a payout wallet.
 *
 * - wallet:  the address IS the wallet.
 * - social:  we derive a deterministic *managed* wallet for the handle. Fees
 *            route there immediately; the real owner logs in with the matching
 *            social account at /claim to sweep the balance to their own wallet.
 *
 * The creator no longer has to know or verify the recipient's wallet — they
 * just enter a handle.
 */
export async function GET(req: NextRequest) {
  const provider = req.nextUrl.searchParams.get("provider") as Provider | null;
  const raw = req.nextUrl.searchParams.get("username")?.trim() ?? "";

  if (!provider || !["twitter", "github", "wallet"].includes(provider)) {
    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  }

  const username = raw.replace(/^@/, "");
  if (!username) {
    return NextResponse.json({ error: "Username required" }, { status: 400 });
  }

  if (provider === "wallet") {
    if (!isAddress(username)) {
      return NextResponse.json({ error: "Invalid wallet address" }, { status: 400 });
    }
    return NextResponse.json({
      provider,
      username,
      wallet: username,
      managed: false,
      verified: true,
    });
  }

  if (!isManagedConfigured()) {
    return NextResponse.json({
      provider,
      username,
      wallet: null,
      managed: false,
      verified: false,
      message: "Social reward routing isn't enabled yet. Use a wallet address for now.",
    });
  }

  const wallet = deriveManagedAddress(provider, username);
  return NextResponse.json({
    provider,
    username,
    wallet,
    managed: true,
    verified: true,
  });
}
