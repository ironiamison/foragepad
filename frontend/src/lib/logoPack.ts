import type { TokenMetadata } from "@/lib/metadata";
import { ipfsToHttp } from "@/lib/metadata";

export type LogoPackInput = {
  name: string;
  symbol: string;
  token: string;
  pool?: string;
  meta?: TokenMetadata | null;
};

/** Plain-text block creators paste into DexScreener's Update Token Info form. */
export function buildLogoCopyPack(input: LogoPackInput): string {
  const { name, symbol, token, pool, meta } = input;
  const image = meta?.image ? ipfsToHttp(meta.image) : "";
  const lines = [
    `Name: ${name}`,
    `Symbol: ${symbol}`,
    `Contract: ${token}`,
    pool ? `Pool: ${pool}` : "",
    meta?.description ? `Description: ${meta.description}` : "",
    meta?.website ? `Website: ${meta.website}` : "",
    meta?.twitter ? `Twitter/X: ${meta.twitter}` : "",
    meta?.telegram ? `Telegram: ${meta.telegram}` : "",
    meta?.discord ? `Discord: ${meta.discord}` : "",
    image ? `Logo URL: ${image}` : "",
    meta?.banner ? `Banner URL: ${ipfsToHttp(meta.banner)}` : "",
  ].filter(Boolean);
  return lines.join("\n");
}

export async function downloadLogoImage(imageUrl: string, filename: string): Promise<void> {
  const url = ipfsToHttp(imageUrl);
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not fetch logo");
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objectUrl);
}
