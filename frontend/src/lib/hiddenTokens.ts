/**
 * Tokens hidden from every site feed (Explore, Pulse, Live forge, search).
 * On-chain launch data can't be deleted, so old test launches / spam are
 * filtered out here by address (lowercased).
 */
const HIDDEN = new Set<string>([
  // Old test curve launch of "Forage Coin / FURNACE"
  "0x0108e825361743c38675a1b6ea4365e2a1b1bc32",
]);

export function isHiddenToken(address?: string | null): boolean {
  return !!address && HIDDEN.has(address.toLowerCase());
}
