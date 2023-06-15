# settle Function
> One-time-payment 释放资金给商家

## Solidity
```solidity
function settle(bytes32 _id, address _token, address _receiver) external;
```
#### Params
- _id - `0x${string}` 订阅服务ID(Bytes32)
- _token - `0x${string}` 货币地址
- _receiver - `0x${string}` 商家地址
#### Return
- none

## Event
- emit [OneTimePayment(id, receiver, amount)](/docs/events/OneTimePayment)

## Error
- 如果 `non-owner` 调用将会抛出错误 `NotRoleAuthorizedError`
- 如果 `_id == bytes32(0)` 将会抛出错误 `InvalidServiceID`
- 如果 `_token == address(0)` 将会抛出错误 `AddressIsZero`
- 如果 `_receiver == address(0)` 将会抛出错误 `AddressIsZero`

## Frontend
```yaml
# ignore
```

## Backend
::: code-group
```ts [example.ts]
import { getAddress, stringToHex } from 'viem';
import { publicClient, walletClient, account } from "./client.ts";
import { payment_address, usdt_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const settle = async (unique_id: string, business: string) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: payment_address,
            abi: paymentABI,
            functionName: "settle",
            args: [
                subscription_id,
                usdt_address,
                getAddress(business)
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