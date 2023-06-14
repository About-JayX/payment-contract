# allowance Function
> 获取授权额度

## Solidity
```solidity
function allowance(address owner, address spender) external view returns (uint256);
```
#### Params
- owner - `0x${string}` 用户地址
- spender - `0x${string}` 授权地址
#### Return
- none

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { getAddress } from "viem";
import { usdt_address, payment_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getAllowance = async (user: string) => {
    const allowance = await publicClient.readContract({
        address: usdt_address,
        abi: usdtABI,
        functionName: "allowance",
        args: [
            getAddress(user),
            payment_address
        ]
    });
}
```
```ts [addresses.ts]
import { getAddress } from 'viem';

export const payment_address = getAddress("0x0000...0000");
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
import { usdt_address, payment_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const getAllowance = async (user: string) => {
    const allowance = await publicClient.readContract({
        address: usdt_address,
        abi: usdtABI,
        functionName: "allowance",
        args: [
            getAddress(user),
            payment_address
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

export const payment_address = getAddress("0x0000...0000");
export const usdt_address = getAddress("0x0000...0000");
```
```ts [usdt.abi.ts]
export const usdtABI = [
    //...
] as const;
```
:::