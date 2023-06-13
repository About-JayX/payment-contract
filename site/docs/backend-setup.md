# Backend set up

## Quick start

### 1. Configuring public client
```ts
import { createPublicClient, http } from 'viem';
import { polygonMumbai } from 'viem/chains';

const publicClient = createPublicClient({
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!"),
});
```

### 2. Configuring wallet client
```ts
import { createWalletClient, http } from 'viem';
import { mnemonicToAccount, privateKeyToAccount } from 'viem/accounts';
import { polygonMumbai } from 'viem/chains';

// const account = mnemonicToAccount('legal winner thank year wave sausage worth useful legal winner thank yellow');
const account = privateKeyToAccount('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');

const walletClient = createWalletClient({
  account,
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!")
});
```