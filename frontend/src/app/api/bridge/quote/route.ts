import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const RELAY_API = "https://api.relay.link";
const NATIVE = "0x0000000000000000000000000000000000000000";

type Body = {
  originChainId?: number;
  destinationChainId?: number;
  amountWei?: string;
  user?: string;
  recipient?: string;
};

/**
 * Proxies a Relay bridge quote so the browser can request it without CORS and
 * we keep one place to shape the request. Native ETH → native ETH only.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const { originChainId, destinationChainId, amountWei, user, recipient } = body;

  if (!originChainId || !destinationChainId || !amountWei || !user) {
    return NextResponse.json({ error: "Missing bridge parameters" }, { status: 400 });
  }
  if (!/^\d+$/.test(amountWei) || amountWei === "0") {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  try {
    const res = await fetch(`${RELAY_API}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user,
        recipient: recipient ?? user,
        originChainId,
        destinationChainId,
        originCurrency: NATIVE,
        destinationCurrency: NATIVE,
        amount: amountWei,
        tradeType: "EXACT_INPUT",
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message ?? "Relay could not quote this route." },
        { status: res.status },
      );
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Could not reach the bridge service." }, { status: 502 });
  }
}
