import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, isSessionConfigured, verifySession } from "@/lib/server/session";
import { deriveManagedAddress, isManagedConfigured } from "@/lib/server/managedWallet";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (!isSessionConfigured()) {
    return NextResponse.json({ authenticated: false, configured: false });
  }

  const session = verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ authenticated: false, configured: true });
  }

  let managedAddress: string | null = null;
  if (isManagedConfigured()) {
    try {
      managedAddress = deriveManagedAddress(session.provider, session.handle);
    } catch {
      managedAddress = null;
    }
  }

  return NextResponse.json({
    authenticated: true,
    configured: true,
    provider: session.provider,
    handle: session.handle,
    managedAddress,
  });
}
