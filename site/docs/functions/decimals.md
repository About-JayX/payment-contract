# decimals Function
> 获取代币小数精度

## Solidity
```solidity
function decimals() external view returns (uint8);
```
#### Params
- none
#### Return
- token decimals - `number`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { usdt_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getDecimals = async () => {
    const decimals = await publicClient.readContract({
        address: usdt_address,
        abi: usdtABI,
        functionName: "decimals"
    });
}
```
```ts [addresses.ts]
import { getAddress } from 'viem';

export const usdt_address = getAddress("0x0000...0000");
```
```ts [usdt.abi.ts]
export const usdtABI = [
    //...
] as const;
```
:::

## Backend
::: code-group
```ts [example.ts]
import { publicClient } from "./client.ts";
import { usdt_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const getDecimals = async () => {
    const decimals = await publicClient.readContract({
        address: usdt_address,
        abi: usdtABI,
        functionName: "decimals"
    });
}
```
```ts [client.ts]
import { createPublicClient, http } from 'viem';
import { polygonMumbai } from 'viem/chains';

export const publicClient = createPublicClient({
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!"),
});
```
```ts [addresses.ts]
import { getAddress } from 'viem';

export const usdt_address = getAddress("0x0000...0000");
```
```ts [usdt.abi.ts]
export const usdtABI = [
    //...
] as const;
```
:::