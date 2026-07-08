import { createHmac, timingSafeEqual } from "crypto";

/**
 * Lightweight, stateless, HMAC-signed session cookie.
 * Proves a user has authenticated a social identity (via OAuth) without a DB.
 */

export const SESSION_COOKIE = "furnace_session";
export const OAUTH_STATE_COOKIE = "furnace_oauth_state";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days (seconds)

export type Session = {
  provider: "github" | "twitter";
  handle: string;
  iat: number; // issued-at, unix seconds
};

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.trim().length < 16) throw new Error("SESSION_SECRET not configured");
  return s.trim();
}

export function isSessionConfigured(): boolean {
  const s = process.env.SESSION_SECRET;
  return typeof s === "string" && s.trim().length >= 16;
}

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(str: string): Buffer {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  return Buffer.from(str.replace(/-/g, "+").replace(/_/g, "/") + pad, "base64");
}

export function signSession(session: Session): string {
  const payload = b64url(Buffer.from(JSON.stringify(session)));
  const sig = b64url(createHmac("sha256", secret()).update(payload).digest());
  return `${payload}.${sig}`;
}

export function verifySession(token: string | undefined | null): Session | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = b64url(createHmac("sha256", secret()).update(payload).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const session = JSON.parse(fromB64url(payload).toString("utf8")) as Session;
    if (typeof session.iat !== "number") return null;
    if (Date.now() / 1000 - session.iat > SESSION_MAX_AGE) return null;
    if (session.provider !== "github" && session.provider !== "twitter") return null;
    if (typeof session.handle !== "string" || !session.handle) return null;
    return session;
  } catch {
    return null;
  }
}
