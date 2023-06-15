# terminateByOwner Function
> 管理员终止订阅服务

## Solidity
```solidity
function terminateByOwner(bytes32 _id, uint _amount) external;
```
#### Params
- _id - `0x${string}` 订阅服务ID(Bytes32)
- _amount - `bigint`  扣除的押金数量
#### Return
- none

## Event
- emit [TerminateService(id, buyer, seller, amount, fee)](/docs/events/TerminateService)

## Error
- 如果 `non-owner` 调用将会抛出错误 `NotRoleAuthorizedError`
- 如果 `_id == bytes32(0)` 将会抛出错误 `InvalidServiceID`
- 如果服务已经 `终止(Terminated)` 调用将会抛出错误 `ServiceTerminated`
- 如果不是 `订阅服务的商家` 调用将会抛出错误 `UnauthService`
- 如果 `_amount` 大于 `订阅服务押金` 将会抛出错误 `InsufficientBalance`

## Frontend
```yaml
# ignore
```

## Backend
::: code-group
```ts [example.ts]
import { stringToHex } from 'viem';
import { publicClient, walletClient, account } from "./client.ts";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const terminate = async (unique_id: string, amount: bigint) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: payment_address,
            abi: paymentABI,
            functionName: "terminateByOwner",
            args: [
                subscription_id,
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
```
```ts [payment.abi.ts]
export const paymentABI = [
    //...
] as const;
```
:::