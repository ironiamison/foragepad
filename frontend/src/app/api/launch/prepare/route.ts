import { NextRequest, NextResponse } from "next/server";
import { encodeFunctionData, isAddress, parseEther } from "viem";
import { factoryAbi } from "@/lib/abi";
import { CONTRACTS } from "@/lib/chain";
import { rateLimit } from "@/lib/rateLimit";
import { supplyToWei, profileToEnum, feeDistributionToEnum, TokenProfile, FeeDistribution } from "@/lib/types";

export const runtime = "nodejs";

const CHAIN_ID = 4663;
const FACTORY = CONTRACTS.factory;

const PROFILES: TokenProfile[] = ["Memecoin", "Growth", "Bluechip", "Custom"];
const FEE_MODES: FeeDistribution[] = ["Staking", "Creator", "BuybackBurn", "AddLiquidity", "None"];
const SUPPLIES = ["10K", "1M", "10M", "100M", "1B", "10B"] as const;

type Body = {
  name?: string;
  symbol?: string;
  description?: string;
  image?: string;
  banner?: string;
  socials?: {
    twitter?: string;
    telegram?: string;
    discord?: string;
    github?: string;
    gitbook?: string;
    website?: string;
  };
  profile?: string;
  feeDistribution?: string;
  bondingCurveFeeBps?: number;
  postGradFeeBps?: number;
  tokenSupply?: string;
  developerBuyEth?: number | string;
  feeRecipient?: string;
  feeRecipients?: string[];
  feeBps?: number[];
  antiSnipe?: boolean;
};

const SPEC = {
  endpoint: "/api/launch/prepare",
  method: "POST",
  description:
    "Prepares a non-custodial token launch on Robinhood Chain. Pins metadata to IPFS and returns the exact transaction (to, data, value) for the FurnaceLaunchFactory.launchToken call. You sign and broadcast it from your own wallet — Furnace never touches your keys.",
  chainId: CHAIN_ID,
  factory: FACTORY ?? null,
  body: {
    name: "string (required)",
    symbol: "string (required, <=10 chars)",
    description: "string (optional)",
    image: "string url or ipfs:// (optional)",
    banner: "string url (optional)",
    socials: "{ twitter, telegram, discord, github, gitbook, website } (optional)",
    profile: "Memecoin | Growth | Bluechip | Custom (default Growth)",
    feeDistribution: "Creator | BuybackBurn | AddLiquidity | Staking | None (default None)",
    bondingCurveFeeBps: "number, must be 150 (total trade fee is fixed at 1.50%)",
    postGradFeeBps: "creator share of post-grad Uniswap pool fees, bps 0-9000 (default 5000 = 50%)",
    tokenSupply: "10K | 1M | 10M | 100M | 1B | 10B (default 1B)",
    developerBuyEth: "number, optional ETH to buy your own token at launch",
    feeRecipient: "0x address that receives creator fees (Creator mode)",
    feeRecipients: "0x address[] for on-chain fee splitting (Creator mode)",
    feeBps: "number[] matching feeRecipients (bps of creator share)",
    antiSnipe: "bool, cap per-wallet buys for the first 90s to block snipers (default true)",
  },
  returns: {
    chainId: "4663",
    to: "factory address",
    data: "0x calldata for launchToken",
    value: "wei to send (developer buy), as decimal string",
    metadataUri: "ipfs:// or data: uri that was pinned",
  },
  example:
    "curl -X POST https://foragepad.com/api/launch/prepare -H 'content-type: application/json' -d '{\"name\":\"ForgeCoin\",\"symbol\":\"FORGE\",\"description\":\"A token forged on Robinhood Chain.\",\"profile\":\"Growth\"}'",
};

export async function GET() {
  return NextResponse.json(SPEC);
}

async function pinMetadata(meta: Record<string, unknown>): Promise<string> {
  const jwt = process.env.PINATA_JWT;
  if (jwt) {
    try {
      const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: "POST",
        headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          pinataContent: meta,
          pinataMetadata: { name: (meta.name as string) ?? "furnace-token-metadata" },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { IpfsHash: string };
        return `ipfs://${data.IpfsHash}`;
      }
    } catch {
      /* fall through to inline metadata */
    }
  }
  return `data:application/json,${encodeURIComponent(JSON.stringify(meta))}`;
}

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, { key: "launch-prepare", limit: 20, windowMs: 60_000 });
  if (limited) return limited;

  if (!FACTORY) {
    return NextResponse.json(
      { error: "Factory not configured on this deployment (NEXT_PUBLIC_FACTORY_ADDRESS)." },
      { status: 503 },
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const symbol = (body.symbol ?? "").trim().toUpperCase();
  if (!name) return NextResponse.json({ error: "name is required." }, { status: 400 });
  if (name.length > 30)
    return NextResponse.json({ error: "name must be 30 characters or fewer." }, { status: 400 });
  if (!symbol) return NextResponse.json({ error: "symbol is required." }, { status: 400 });
  if (symbol.length > 10)
    return NextResponse.json({ error: "symbol must be 10 characters or fewer." }, { status: 400 });

  const profile = (body.profile ?? "Growth") as TokenProfile;
  if (!PROFILES.includes(profile))
    return NextResponse.json({ error: `profile must be one of ${PROFILES.join(", ")}.` }, { status: 400 });

  const feeDistribution = (body.feeDistribution ?? "None") as FeeDistribution;
  if (!FEE_MODES.includes(feeDistribution))
    return NextResponse.json({ error: `feeDistribution must be one of ${FEE_MODES.join(", ")}.` }, { status: 400 });

  const tokenSupply = (body.tokenSupply ?? "1B") as (typeof SUPPLIES)[number];
  if (!SUPPLIES.includes(tokenSupply))
    return NextResponse.json({ error: `tokenSupply must be one of ${SUPPLIES.join(", ")}.` }, { status: 400 });

  const bondingCurveFeeBps = body.bondingCurveFeeBps ?? 150;
  if (bondingCurveFeeBps !== 150)
    return NextResponse.json(
      { error: "bondingCurveFeeBps is fixed at 150 (1.50% total trade fee)." },
      { status: 400 },
    );

  const postGradFeeBps = body.postGradFeeBps ?? 5000;
  if (postGradFeeBps < 0 || postGradFeeBps > 9000)
    return NextResponse.json(
      { error: "postGradFeeBps (creator share of post-grad pool fees) must be between 0 and 9000." },
      { status: 400 },
    );

  const developerBuyEth = Number(body.developerBuyEth ?? 0);
  if (!Number.isFinite(developerBuyEth) || developerBuyEth < 0)
    return NextResponse.json({ error: "developerBuyEth must be a non-negative number." }, { status: 400 });

  const ZERO = "0x0000000000000000000000000000000000000000" as `0x${string}`;

  let feeRecipient: `0x${string}` = ZERO;
  if (body.feeRecipient) {
    if (!isAddress(body.feeRecipient))
      return NextResponse.json({ error: "feeRecipient is not a valid address." }, { status: 400 });
    feeRecipient = body.feeRecipient as `0x${string}`;
  }

  const feeRecipients = (body.feeRecipients ?? []) as string[];
  const feeBps = (body.feeBps ?? []) as number[];
  if (feeRecipients.length !== feeBps.length)
    return NextResponse.json({ error: "feeRecipients and feeBps must be the same length." }, { status: 400 });
  if (feeRecipients.length > 0 && feeDistribution !== "Creator")
    return NextResponse.json(
      { error: "feeRecipients/feeBps require feeDistribution = Creator." },
      { status: 400 },
    );
  for (const r of feeRecipients) {
    if (!isAddress(r))
      return NextResponse.json({ error: `feeRecipients contains an invalid address: ${r}` }, { status: 400 });
  }
  if (feeBps.reduce((a, b) => a + b, 0) > 10_000)
    return NextResponse.json({ error: "feeBps total cannot exceed 10000 (100%)." }, { status: 400 });

  const meta: Record<string, unknown> = { name, description: body.description ?? "" };
  if (body.image) meta.image = body.image;
  if (body.banner) meta.banner = body.banner;
  if (feeRecipient !== ZERO) meta.feeRecipient = feeRecipient;
  const s = body.socials ?? {};
  for (const key of ["twitter", "telegram", "discord", "github", "gitbook", "website"] as const) {
    if (s[key]) meta[key] = s[key];
  }

  const metadataUri = await pinMetadata(meta);
  const developerBuyWei = developerBuyEth > 0 ? parseEther(String(developerBuyEth)) : BigInt(0);
  const antiSnipe = body.antiSnipe ?? true;

  const data = encodeFunctionData({
    abi: factoryAbi,
    functionName: "launchToken",
    args: [
      {
        name,
        symbol,
        metadataUri,
        profile: profileToEnum(profile),
        feeDistribution: feeDistributionToEnum(feeDistribution),
        bondingCurveFeeBps,
        postGradFeeBps,
        tokenSupply: supplyToWei(tokenSupply),
        developerBuyWei,
        feeRecipient,
        feeRecipients: feeRecipients as `0x${string}`[],
        feeBps,
        antiSnipe,
      },
    ],
  });

  return NextResponse.json({
    chainId: CHAIN_ID,
    to: FACTORY,
    data,
    value: developerBuyWei.toString(),
    metadataUri,
    config: {
      name,
      symbol,
      profile,
      feeDistribution,
      bondingCurveFeeBps,
      postGradFeeBps,
      tokenSupply,
      developerBuyEth,
      antiSnipe,
    },
    note: "Sign and broadcast this transaction from your own wallet on Robinhood Chain (chainId 4663). The token & curve addresses are emitted in the Launched event of the receipt.",
  });
}
