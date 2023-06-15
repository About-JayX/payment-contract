# getWithdrawSecurityQuota Function
> 获取订阅服务可提现押金额度

## Solidity
```solidity
function getWithdrawSecurityQuota(bytes32 _id) external view returns (uint);
```
#### Params
- subscription id - `0x${string}`
#### Return
- quota - `bigint`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient } from "wagmi";
import { stringToHex } from 'viem';
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();

const getQuota = async (unique_id: string) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    const quota = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getWithdrawSecurityQuota",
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
import { stringToHex } from 'viem'
import { publicClient } from "./client.ts";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const getQuota = async (unique_id: string) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    const quota = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getWithdrawSecurityQuota",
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