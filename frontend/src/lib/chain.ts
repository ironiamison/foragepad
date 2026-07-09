import { defineChain } from "viem";

export const robinhoodChain = defineChain({
  id: 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.mainnet.chain.robinhood.com"] },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://robinhoodchain.blockscout.com",
    },
  },
});

/** Env values can pick up stray whitespace/newlines when set via CLI — sanitize. */
function cleanAddress(v: string | undefined): `0x${string}` | undefined {
  const t = v?.trim();
  return t && /^0x[0-9a-fA-F]{40}$/.test(t) ? (t as `0x${string}`) : undefined;
}

export const CONTRACTS = {
  factory: cleanAddress(process.env.NEXT_PUBLIC_FACTORY_ADDRESS),
  furnace: cleanAddress(process.env.NEXT_PUBLIC_FURNACE_ADDRESS),
  vault: cleanAddress(process.env.NEXT_PUBLIC_VAULT_ADDRESS),
  lpLocker: cleanAddress(process.env.NEXT_PUBLIC_LP_LOCKER_ADDRESS),
  instantLauncher: cleanAddress(process.env.NEXT_PUBLIC_INSTANT_LAUNCHER_ADDRESS),
};

export const WETH = "0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73" as const;
export const SWAP_ROUTER = "0xCaf681a66D020601342297493863E78C959E5cb2" as const;
export const POOL_FEE = 10_000;

/** Protocol fee on every curve trade (bps → display % = bps / 100) */
export const PLATFORM_FEE_BPS = 50;
export const PLATFORM_TREASURY_BPS = 40;
export const PLATFORM_BURN_BPS = 10;
export const PLATFORM_FEE_LABEL = `${(PLATFORM_FEE_BPS / 100).toFixed(2)}%`;
export const PLATFORM_TREASURY_LABEL = `${(PLATFORM_TREASURY_BPS / 100).toFixed(2)}%`;
export const PLATFORM_BURN_LABEL = `${(PLATFORM_BURN_BPS / 100).toFixed(2)}%`;
