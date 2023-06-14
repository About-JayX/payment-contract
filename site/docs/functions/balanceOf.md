# balanceOf Function
> 获取代币余额

## Solidity
```solidity
function balanceOf(address account) external view returns (uint256);
```
#### Params
- account - `0x${string}` 钱包地址
#### Return
- none

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { getAddress } from "viem";
import { usdt_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getBalance = async (user: string) => {
    const balance = await publicClient.readContract({
        address: usdt_address,
        abi: usdtABI,
        functionName: "balanceOf",
        args: [
            getAddress(user)
        ]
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
import { getAddress } from "viem";
import { publicClient } from "./client.ts";
import { usdt_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const getBalance = async (user: string) => {
    const balance = await publicClient.readContract({
        address: usdt_address,
        abi: usdtABI,
        functionName: "balanceOf",
        args: [
            getAddress(user)
        ]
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