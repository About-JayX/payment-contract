# billing Function
> 订阅服务费用结算

## Solidity
```solidity
function billing(
    bytes32[] calldata _ids,
    uint[] calldata _amounts
) external;
```
#### Params
- _id - `0x${string}[]` 订阅服务ID列表(Bytes32)
- _amounts - `0x${string}[]` 账单列表
#### Return
- none

## Event
- emit [SubscriptionBilling(ids, amounts, fess)](/docs/events/SubscriptionBilling)

## Error
- 如果 `non-owner` 调用将会抛出错误 `NotRoleAuthorizedError`
- 如果 `_ids.length != _amounts.length` 将会抛出 `ArrayMismatch`
- 如果 `_ids[x] == bytes32(0)` 将会抛出错误 `InvalidAmount`
- 如果 `_amounts[x] == 0` 将会抛出错误 `AddressIsZero`

## Frontend
```yaml
# ignore
```

## Backend
::: code-group
```ts [example.ts]
import { getAddress } from 'viem';
import { publicClient, walletClient, account } from "./client.ts";
import { payment_address, usdt_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const billing = async (ids: `0x${string}`[], bills: bigint[]) => {
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: payment_address,
            abi: paymentABI,
            functionName: "billing",
            args: [
                ids,
                bills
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
import { createPublicClient, createWalletClient, http } from 'viem';
import { privateKeyToAccount } from "viem/accounts";
import { polygonMumbai } from 'viem/chains';

export const publicClient = createPublicClient({
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!"),
});

export const account = privateKeyToAccount('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');

export const walletClient = createWalletClient({
  account,
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!")
});
```
```ts [addresses.ts]
import { getAddress } from 'viem';

export const payment_address = getAddress("0x0000...0000");
export const usdt_address = getAddress("0x0000...0000");
```
```ts [payment.abi.ts]
export const paymentABI = [
    //...
] as const;
```
:::