import { NextResponse } from "next/server";

// Live ETH/USD for display. Robinhood Chain's native token is bridged ETH, so
// mainnet ETH price is the right reference. Cached at the edge to stay cheap.
export const revalidate = 60;

const FALLBACK_USD = 1700;

export async function GET() {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
      { next: { revalidate: 60 } },
    );
    if (!res.ok) throw new Error(`coingecko ${res.status}`);
    const json = await res.json();
    const usd = Number(json?.ethereum?.usd);
    if (!Number.isFinite(usd) || usd <= 0) throw new Error("bad price payload");
    return NextResponse.json(
      { usd },
      { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch (err) {
    console.error("[eth-price] falling back:", err);
    return NextResponse.json({ usd: FALLBACK_USD, fallback: true });
  }
}
