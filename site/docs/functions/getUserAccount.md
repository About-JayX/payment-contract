# getUserAccount Function
> 获取账户数据

## Solidity
```solidity
function getUserAccount(address _user) external view returns (Account memory);
```
[Account](/docs/structs/Account) 的返回类型为`[number, bigint, bigint]`
### params
- user address - `0x${string}`
### Return
- account data - [Account](/docs/structs/Account)

## Frontend
::: code-group
```tsx [example.tsx]
import { useAccount, usePublicClient } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { address } = useAccount();

const getUserAccount = async () => {
    const { accountType, balance, feeDiscount } = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getUserAccount",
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

const getUserAccount = async (address: `0x${string}`) => {
    const { accountType, balance, feeDiscount } = await publicClient.readContract({
        address: payment_address,
        abi: paymentABI,
        functionName: "getUserAccount",
        args: [
            address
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