import { createHmac } from "crypto";
import { privateKeyToAccount } from "viem/accounts";

/**
 * Managed (custodial) wallets for social recipients.
 *
 * When a creator routes fees to an X / GitHub handle, we don't have that
 * person's wallet yet. Instead we deterministically derive a wallet from the
 * handle + a server-side master seed and route fees there. Later the real
 * owner proves the handle (OAuth login) and sweeps the balance to their own
 * wallet via the /claim flow.
 *
 * Derivation is deterministic: the same handle always maps to the same wallet,
 * so no database is required to remember the address. The private key never
 * leaves the server.
 */

export type ManagedProvider = "twitter" | "github";

const DERIVATION_TAG = "furnace-managed-wallet:v1";

export function isManagedConfigured(): boolean {
  const seed = process.env.WALLET_MASTER_SEED;
  return typeof seed === "string" && seed.trim().length >= 16;
}

export function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase().replace(/^@/, "");
}

function deriveManagedPrivateKey(provider: ManagedProvider, handle: string): `0x${string}` {
  const seed = process.env.WALLET_MASTER_SEED;
  if (!seed || seed.trim().length < 16) {
    throw new Error("WALLET_MASTER_SEED not configured");
  }
  const normalized = normalizeHandle(handle);
  if (!normalized) throw new Error("Empty handle");
  const digest = createHmac("sha256", seed.trim())
    .update(`${DERIVATION_TAG}:${provider}:${normalized}`)
    .digest("hex");
  return `0x${digest}` as `0x${string}`;
}

export function deriveManagedAccount(provider: ManagedProvider, handle: string) {
  return privateKeyToAccount(deriveManagedPrivateKey(provider, handle));
}

export function deriveManagedAddress(provider: ManagedProvider, handle: string): `0x${string}` {
  return deriveManagedAccount(provider, handle).address;
}
