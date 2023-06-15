# getService Function
> 获取订阅服务数据

## Solidity
```solidity
function getService(bytes32 _id) external view returns (Service memory);
```
#### Params
- _id - `0x${string}` 订阅服务ID(Bytes32)
#### Return
- service data - [Service](/docs/structs/Service)

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { stringToHex } from 'viem';
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getService = async (unique_id: string) => {
    const salt_id = stringToHex(unique_id, { size: 32 });
    const { terminated, buyer, seller, security, lastConsume } = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getService",
        args: [
            salt_id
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

const getService = async (unique_id: string) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    const { terminated, buyer, seller, security, lastConsume } = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getService",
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