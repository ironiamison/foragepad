import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http, encodeAbiParameters, parseAbiParameters } from "viem";
import standardInput from "@/lib/launchedTokenStandardInput.json";
import {
  BLOCKSCOUT_API,
  BLOCKSCOUT_V2,
  LAUNCHED_TOKEN_COMPILER,
  LAUNCHED_TOKEN_CONTRACT,
  ROBINHOOD_RPC,
} from "@/lib/verifyContract";

export const runtime = "nodejs";

const tokenAbi = [
  { type: "function", name: "name", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "symbol", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "creator", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "factory", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
] as const;

const client = createPublicClient({ transport: http(ROBINHOOD_RPC) });

const isAddress = (s: string) => /^0x[0-9a-fA-F]{40}$/.test(s);

async function alreadyVerified(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${BLOCKSCOUT_V2}/smart-contracts/${token}`, { cache: "no-store" });
    if (!res.ok) return false;
    const json = await res.json();
    return json?.is_verified === true;
  } catch {
    return false;
  }
}

/**
 * Verifies a LaunchedToken's source on Blockscout. Reads name/symbol/creator/
 * factory straight from the contract so the constructor args always match the
 * on-chain deployment. Idempotent — skips if the address is already verified.
 */
export async function POST(req: NextRequest) {
  let token = "";
  try {
    const body = await req.json();
    token = String(body?.token ?? "").trim();
  } catch {
    /* fall through to validation */
  }

  if (!isAddress(token)) {
    return NextResponse.json({ ok: false, error: "invalid token address" }, { status: 400 });
  }
  const address = token as `0x${string}`;

  if (await alreadyVerified(address)) {
    return NextResponse.json({ ok: true, alreadyVerified: true });
  }

  // Read the constructor inputs from the deployed contract itself.
  let name: string;
  let symbol: string;
  let creator: string;
  let factory: string;
  try {
    [name, symbol, creator, factory] = await Promise.all([
      client.readContract({ address, abi: tokenAbi, functionName: "name" }),
      client.readContract({ address, abi: tokenAbi, functionName: "symbol" }),
      client.readContract({ address, abi: tokenAbi, functionName: "creator" }),
      client.readContract({ address, abi: tokenAbi, functionName: "factory" }),
    ]);
  } catch {
    // Contract may not be indexed/callable yet (just deployed) — let the caller retry.
    return NextResponse.json({ ok: false, error: "token not readable yet", retry: true }, { status: 503 });
  }

  const constructorArgs = encodeAbiParameters(
    parseAbiParameters("string, string, address, address"),
    [name, symbol, creator as `0x${string}`, factory as `0x${string}`],
  ).slice(2);

  const form = new URLSearchParams({
    module: "contract",
    action: "verifysourcecode",
    codeformat: "solidity-standard-json-input",
    contractaddress: address,
    contractname: LAUNCHED_TOKEN_CONTRACT,
    compilerversion: LAUNCHED_TOKEN_COMPILER,
    constructorArguements: constructorArgs,
    autodetectConstructorArguments: "false",
    sourceCode: JSON.stringify(standardInput),
  });

  try {
    const res = await fetch(BLOCKSCOUT_API, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const json = await res.json().catch(() => ({}));
    const msg = String(json?.result ?? json?.message ?? "");

    // Blockscout returns status "1" + a GUID on accept; "already verified" is a success too.
    if (json?.status === "1" || /already verified/i.test(msg)) {
      return NextResponse.json({ ok: true, guid: json?.result, token: address });
    }
    return NextResponse.json({ ok: false, error: msg || "verification rejected", raw: json }, { status: 502 });
  } catch (err) {
    console.error("[verify] submit failed:", err);
    return NextResponse.json({ ok: false, error: "submit failed" }, { status: 502 });
  }
}
