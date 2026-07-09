/**
 * Shared constants for auto-verifying LaunchedToken instances on the Robinhood
 * Chain Blockscout. Every instant-launch token is the same LaunchedToken
 * bytecode, so a single standard-JSON input verifies any address — only the
 * constructor args (name/symbol/creator/factory) differ per token.
 */

export const BLOCKSCOUT_API = "https://robinhoodchain.blockscout.com/api";
export const BLOCKSCOUT_V2 = "https://robinhoodchain.blockscout.com/api/v2";

// Must match how the tokens were compiled + deployed (foundry.toml).
export const LAUNCHED_TOKEN_COMPILER = "v0.8.24+commit.e11b9ed9";
export const LAUNCHED_TOKEN_CONTRACT = "src/LaunchedToken.sol:LaunchedToken";

// Fixed-supply token used by the instant-pool launcher (no mint fn → not mintable).
export const INSTANT_TOKEN_CONTRACT = "src/InstantToken.sol:InstantToken";

export const ROBINHOOD_RPC = "https://rpc.mainnet.chain.robinhood.com";
