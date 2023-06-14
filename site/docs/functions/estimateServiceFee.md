# estimateServiceFee Function
> 估算服务手续费

## Solidity
```solidity
function estimateServiceFee(uint _amount) external view returns (uint);
```
#### Params
- _amount - `bigint` 金额
#### Return
- service fee - `bigint`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getServiceFee = async (amount: bigint) => {
    const fee = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "estimateServiceFee",
        args: [
            amount
        ]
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

const getServiceFee = async (amount: bigint) => {
    const fee = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "estimateServiceFee",
        args: [
            amount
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
```
```ts [payment.abi.ts]
export const paymentABI = [
    //...
] as const;
```
:::