"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, createConfig, http } from "wagmi";
import { mainnet, base, arbitrum, optimism } from "wagmi/chains";
import { injected } from "wagmi/connectors";
import { robinhoodChain } from "@/lib/chain";
import { ReactNode, useState } from "react";

// Robinhood is the primary chain; the EVM origin chains are registered so the
// in-app bridge can switch to them and sign the origin-side deposit.
const config = createConfig({
  chains: [robinhoodChain, mainnet, base, arbitrum, optimism],
  connectors: [injected()],
  transports: {
    [robinhoodChain.id]: http(),
    [mainnet.id]: http(),
    [base.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
  },
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
