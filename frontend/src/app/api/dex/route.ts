import { NextRequest, NextResponse } from "next/server";
import { foldPairs } from "@/lib/dexscreener";

// Proxy + normalise DexScreener token metrics so the client avoids CORS and we
// can cache at the edge. Query: ?tokens=0x..,0x.. (chain-filtered to Robinhood).
export const revalidate = 30;

const DEX_TOKENS_URL = "https://api.dexscreener.com/latest/dex/tokens/";
const MAX_TOKENS = 30;

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("tokens") ?? "";
  const tokens = Array.from(
    new Set(
      raw
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => /^0x[0-9a-f]{40}$/.test(t)),
    ),
  ).slice(0, MAX_TOKENS);

  if (tokens.length === 0) {
    return NextResponse.json({ metrics: {} });
  }

  try {
    const res = await fetch(`${DEX_TOKENS_URL}${tokens.join(",")}`, {
      next: { revalidate: 30 },
      headers: { accept: "application/json" },
    });
    if (!res.ok) throw new Error(`dexscreener ${res.status}`);
    const json = await res.json();
    const metrics = foldPairs(Array.isArray(json?.pairs) ? json.pairs : []);
    return NextResponse.json(
      { metrics },
      { headers: { "cache-control": "public, s-maxage=30, stale-while-revalidate=120" } },
    );
  } catch (err) {
    console.error("[dex] proxy failed:", err);
    return NextResponse.json({ metrics: {}, fallback: true });
  }
}
