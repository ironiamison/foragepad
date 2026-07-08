import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const RELAY_API = "https://api.relay.link";

/** Proxies Relay's intent status so the client can poll a bridge to completion. */
export async function GET(req: NextRequest) {
  const requestId = req.nextUrl.searchParams.get("requestId")?.trim();
  if (!requestId) {
    return NextResponse.json({ error: "Missing requestId" }, { status: 400 });
  }

  try {
    const res = await fetch(`${RELAY_API}/intents/status?requestId=${encodeURIComponent(requestId)}`, {
      headers: { Accept: "application/json" },
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data?.message ?? "Status unavailable" }, { status: res.status });
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Could not reach the bridge service." }, { status: 502 });
  }
}
