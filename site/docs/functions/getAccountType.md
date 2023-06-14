# getAccountType Function
> 获取账户类型

## Solidity
```solidity
function getAccountType(address _user) external view returns (AccountType);
```
#### Params
- _user - `0x${string}` 用户钱包地址
#### Return
- account type - [AccountType](/docs/structs/AccountType)

## Frontend
::: code-group
```tsx [example.tsx]
import { useAccount, usePublicClient } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { address } = useAccount();

const getAccountType = async () => {
    const res = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getAccountType",
        args: [
            address!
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

const getAccountType = async (address: `0x${string}`) => {
    const res = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getAccountType",
        args: [
            address
        ]
    });
    return res;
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