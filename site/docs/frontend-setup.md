# Frontend set up

## Quick start

### 1. Configuring provider
```tsx
import { FC, ReactNode } from "react";
import { polygonMumbai } from "viem/chains";
import { WagmiConfig, configureChains, createConfig } from 'wagmi';
import { publicProvider } from 'wagmi/providers/public';
import { MetaMaskConnector } from 'wagmi/connectors/metaMask';
import { WalletConnectConnector } from 'wagmi/connectors/walletConnect';

const { chains, publicClient } = configureChains(
    [polygonMumbai],
    [publicProvider()],
);

const connectors = [
    new MetaMaskConnector({
        chains,
        options: {
            shimDisconnect: true,
            UNSTABLE_shimOnConnectSelectAccount: true
        }
    }),
    new WalletConnectConnector({
        chains,
        options: {
            projectId: "xxxx",
            isNewChainsStale: true
        }
    })
];

const wagmiConfig = createConfig({
    autoConnect: true,
    connectors,
    publicClient
});


export const AppProvider: FC<{ children: ReactNode }> = ({ children }) => {
    return (
        <WagmiConfig config={wagmiConfig}>
            {children}
        </WagmiConfig>
    );
}
```

### 2. Use public client
```tsx
import { usePublicClient } from "wagmi";

const publicClient = usePublicClient();
```

### 3. Use wallet client
```tsx
import { useWalletClient } from "wagmi";

const { data: walletClient } = useWalletClient();
```