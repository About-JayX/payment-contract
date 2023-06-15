# getPredictAddress Function
> 获取预测地址

## Solidity
```solidity
function getPredictAddress(bytes32 _id) external view returns (address);
```
#### Params
- _id - `0x${string}` salt值(订单号)
#### Return
- predict address - `0x${string}`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { stringToHex } from 'viem';
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getPredictAddress = async (unique_id: string) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    const predict_address = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getPredictAddress",
        args: [
            subscription_id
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
import { stringToHex } from 'viem';
import { publicClient } from "./client.ts";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const getPredictAddress = async (unique_id: string) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    const predict_address = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getPredictAddress",
        args: [
            subscription_id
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