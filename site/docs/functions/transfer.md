# transfer Function
> 转账函数

## Solidity
```solidity
function transfer(address to, uint256 amount) external returns (bool);
```
#### Params
- to - `0x${string}` 收款地址
- amount - `bigint` 数量
#### Return
- ignore

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient, useWalletClient, useAccount } from "wagmi";
import { getAddress } from "viem";
import { usdt_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const transfer = async (to: string, amount: bigint) => {
    try {
        const { request } = await publicClient.simulateContract({
            account: address!,
            address: usdt_address,
            abi: usdtABI,
            functionName: "transfer",
            args: [
                getAddress(to),
                amount
            ]
        });

        const txHash = await walletClient?.writeContract(request);

        const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
    } catch(err) {
        if (err instanceof BaseError) {
            if (err.cause instanceof ContractFunctionRevertedError) {
                const cause: ContractFunctionRevertedError = err.cause;
                const errorName = cause.data?.errorName ?? "";
                // do something with `errorName`
                return;
            }
            const errorMessage = err.cause.cause.message;
            // do something with `errorMessage`
        }
    }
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
import { publicClient, walletClient, account } from "./client.ts";
import { usdt_address } from "./addresses.ts";
import { usdtABI } from "./payment.abi.ts";

const transfer = async (to: string, amount: bigint) => {
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: usdt_address,
            abi: usdtABI,
            functionName: "transfer",
            args: [
                getAddress(to),
                amount
            ]
        });

        const txHash = await walletClient?.writeContract(request);

        const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
    } catch(err) {
        if (err instanceof BaseError) {
            if (err.cause instanceof ContractFunctionRevertedError) {
                const cause: ContractFunctionRevertedError = err.cause;
                const errorName = cause.data?.errorName ?? "";
                // do something with `errorName`
                return;
            }
            const errorReason = err.cause.reason;
            // do something with `errorReason`
        }
    }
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