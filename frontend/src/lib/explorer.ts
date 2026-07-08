export const BLOCKSCOUT = "https://robinhoodchain.blockscout.com";

export function explorerAddress(address: string): string {
  return `${BLOCKSCOUT}/address/${address}`;
}

export function explorerToken(address: string): string {
  return `${BLOCKSCOUT}/token/${address}`;
}

export function explorerTx(hash: string): string {
  return `${BLOCKSCOUT}/tx/${hash}`;
}
