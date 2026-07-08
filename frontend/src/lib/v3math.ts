import { keccak256, encodePacked, toHex, pad } from "viem";

// Uniswap V3 tick bounds and the Robinhood-chain pool tick spacing (1% fee tier).
export const MIN_TICK = -887272;
export const MAX_TICK = 887272;
export const TICK_SPACING = 200;

const B0 = BigInt(0);
const B1 = BigInt(1);
const B32 = BigInt(32);
const B128 = BigInt(128);
const Q96 = B1 << BigInt(96);
const UINT256_MAX = (B1 << BigInt(256)) - B1;

/**
 * Exact Uniswap V3 TickMath.getSqrtRatioAtTick, ported to BigInt (no bigint literals
 * so it builds under the ES2017 target used by the app).
 * Returns sqrt(price) * 2^96 where price = token1/token0.
 */
export function getSqrtRatioAtTick(tick: number): bigint {
  const absTick = BigInt(Math.abs(tick));
  const bit = (n: number) => absTick & BigInt(n);
  let ratio = bit(0x1) !== B0 ? BigInt("0xfffcb933bd6fad37aa2d162d1a594001") : B1 << B128;
  const mul = (r: bigint, c: bigint) => (r * c) >> B128;
  if (bit(0x2)) ratio = mul(ratio, BigInt("0xfff97272373d413259a46990580e213a"));
  if (bit(0x4)) ratio = mul(ratio, BigInt("0xfff2e50f5f656932ef12357cf3c7fdcc"));
  if (bit(0x8)) ratio = mul(ratio, BigInt("0xffe5caca7e10e4e61c3624eaa0941cd0"));
  if (bit(0x10)) ratio = mul(ratio, BigInt("0xffcb9843d60f6159c9db58835c926644"));
  if (bit(0x20)) ratio = mul(ratio, BigInt("0xff973b41fa98c081472e6896dfb254c0"));
  if (bit(0x40)) ratio = mul(ratio, BigInt("0xff2ea16466c96a3843ec78b326b52861"));
  if (bit(0x80)) ratio = mul(ratio, BigInt("0xfe5dee046a99a2a811c461f1969c3053"));
  if (bit(0x100)) ratio = mul(ratio, BigInt("0xfcbe86c7900a88aedcffc83b479aa3a4"));
  if (bit(0x200)) ratio = mul(ratio, BigInt("0xf987a7253ac413176f2b074cf7815e54"));
  if (bit(0x400)) ratio = mul(ratio, BigInt("0xf3392b0822b70005940c7a398e4b70f3"));
  if (bit(0x800)) ratio = mul(ratio, BigInt("0xe7159475a2c29b7443b29c7fa6e889d9"));
  if (bit(0x1000)) ratio = mul(ratio, BigInt("0xd097f3bdfd2022b8845ad8f792aa5825"));
  if (bit(0x2000)) ratio = mul(ratio, BigInt("0xa9f746462d870fdf8a65dc1f90e061e5"));
  if (bit(0x4000)) ratio = mul(ratio, BigInt("0x70d869a156d2a1b890bb3df62baf32f7"));
  if (bit(0x8000)) ratio = mul(ratio, BigInt("0x31be135f97d08fd981231505542fcfa6"));
  if (bit(0x10000)) ratio = mul(ratio, BigInt("0x9aa508b5b7a84e1c677de54f3e99bc9"));
  if (bit(0x20000)) ratio = mul(ratio, BigInt("0x5d6af8dedb81196699c329225ee604"));
  if (bit(0x40000)) ratio = mul(ratio, BigInt("0x2216e584f5fa1ea926041bedfe98"));
  if (bit(0x80000)) ratio = mul(ratio, BigInt("0x48a170391f7dc42444e8fa2"));

  if (tick > 0) ratio = UINT256_MAX / ratio;

  // sqrtPriceX96 = ratio >> 32, rounding up if any remainder
  const shifted = ratio >> B32;
  return shifted + (ratio % (B1 << B32) === B0 ? B0 : B1);
}

/** Floor-align a tick to the pool tick spacing, clamped to valid bounds. */
export function alignTick(tick: number, spacing: number = TICK_SPACING): number {
  const aligned = Math.floor(tick / spacing) * spacing;
  return Math.max(MIN_TICK, Math.min(MAX_TICK, aligned));
}

/** tick for a raw price (token1 per token0). Both tokens are 18 decimals here. */
export function priceToTick(price: number): number {
  return Math.floor(Math.log(price) / Math.log(1.0001));
}

export type InstantLaunchParams = {
  tickLower: number;
  tickUpper: number;
  sqrtPriceX96: bigint;
  impliedStartMcapEth: number;
  impliedTopMcapEth: number;
};

/**
 * Derive the single-sided V3 position params from desired start/top market caps.
 * price = ETH per token (both 18 decimals => raw ratio). mcap = price * supply.
 * The pool starts at tickLower so the whole position is token-only (no ETH needed).
 */
export function computeInstantLaunchParams(args: {
  startMcapEth: number;
  topMcapEth: number;
  supplyTokens: number;
  spacing?: number;
}): InstantLaunchParams {
  const spacing = args.spacing ?? TICK_SPACING;
  const priceLow = args.startMcapEth / args.supplyTokens;
  const priceHigh = args.topMcapEth / args.supplyTokens;

  const tickLower = alignTick(priceToTick(priceLow), spacing);
  let tickUpper = alignTick(priceToTick(priceHigh), spacing);
  if (tickUpper <= tickLower) tickUpper = tickLower + spacing;

  const sqrtPriceX96 = getSqrtRatioAtTick(tickLower);
  const startPrice = Number((sqrtPriceX96 * sqrtPriceX96 * BigInt(10) ** BigInt(18)) / (Q96 * Q96)) / 1e18;
  return {
    tickLower,
    tickUpper,
    sqrtPriceX96,
    impliedStartMcapEth: startPrice * args.supplyTokens,
    impliedTopMcapEth: Math.pow(1.0001, tickUpper) * args.supplyTokens,
  };
}

/** CREATE2 address from a deployer, salt and init-code hash. */
export function create2Address(
  from: `0x${string}`,
  salt: `0x${string}`,
  initCodeHash: `0x${string}`,
): `0x${string}` {
  const packed = encodePacked(
    ["bytes1", "address", "bytes32", "bytes32"],
    ["0xff", from, salt, initCodeHash],
  );
  const hash = keccak256(packed);
  return `0x${hash.slice(-40)}` as `0x${string}`;
}

/**
 * Mine a salt so the CREATE2 token address sorts below WETH (token == token0),
 * which keeps the single-sided price math unambiguous. WETH is a low address so
 * this needs ~20 tries on average; the loop cap is generous.
 */
export function mineToken0Salt(
  launcher: `0x${string}`,
  initCodeHash: `0x${string}`,
  weth: `0x${string}`,
  maxIterations = 2_000_000,
): { salt: `0x${string}`; token: `0x${string}` } {
  const wethBig = BigInt(weth);
  for (let i = 0; i < maxIterations; i++) {
    const salt = pad(toHex(i), { size: 32 });
    const token = create2Address(launcher, salt, initCodeHash);
    if (BigInt(token) < wethBig) return { salt, token };
  }
  throw new Error("Could not mine a token0 salt");
}
