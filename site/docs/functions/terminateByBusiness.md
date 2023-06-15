# terminateByBusiness Function
> 商家终止订阅服务

## Solidity
```solidity
function terminateByBusiness(bytes32 _id, uint _amount) external;
```
#### Params
- _id - `0x${string}` 订阅服务ID(Bytes32)
- _amount - `bigint`  扣除的押金数量
#### Return
- none

## Event
- emit [TerminateService(id, buyer, seller, amount, fee)](/docs/events/TerminateService)

## Error
- 如果 `_id == bytes32(0)` 将会抛出错误 `InvalidServiceID`
- 如果服务已经 `终止(Terminated)` 调用将会抛出错误 `ServiceTerminated`
- 如果不是 `订阅服务的商家` 调用将会抛出错误 `UnauthService`
- 如果 `_amount` 大于 `订阅服务押金` 将会抛出错误 `InsufficientBalance`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient, useWalletClient, useAccount, stringToHex } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const terminate = async (unique_id: string, amount: bigint) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });

    try {
        const { request } = await publicClient.simulateContract({
            account: address!,
            address: payment_address,
            abi: paymentABI,
            functionName: "terminateByBusiness",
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
            const errorMessage = err.cause.cause.message;
            // do something with `errorMessage`
        }
    }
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
```yaml
# ignore
```