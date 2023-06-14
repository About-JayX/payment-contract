# getUSDTAddress Function
> 获取 USDT Token 合约地址

## Solidity
```solidity
function getUSDTAddress() external view returns (address);
```
#### Params
- none
#### Return
- usdt contract address - `0x${string}`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getUSDTAddress = async () => {
    const addr = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getUSDTAddress"
    });
}
```
```ts [addresses.ts]
import { getAddress } from 'viem';

export const payment_address = getAddress("0x0000...0000");
```
```ts [payment.abi.ts]
export const paymentABI = [
    //...
] as const;
```
:::

## Backend
::: code-group
```ts [example.ts]
import { publicClient } from "./client.ts";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const getUSDTAddress = async () => {
    const addr = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getUSDTAddress"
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
```
```ts [payment.abi.ts]
export const paymentABI = [
    //...
] as const;
```
:::