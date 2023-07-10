# withdrawSecurity Function
> 从Payment订阅服务押金中取款

## Solidity
```solidity
function withdrawSecurity(bytes32 _id, address _to, uint _amount) external;
```
#### Params
- _id - `0x${string}` 订阅服务ID(Bytes32)
- _to - `0x${string}` 提款地址
- _amount - `bigint`  提取的押金数量
#### Return
- none

## Event
- emit [WithdrawSecurity(id, user, to, amount)](/docs/events/WithdrawSecurity)

## Error
- 如果 `_id == bytes32(0)` 将会抛出错误 `InvalidServiceID`
- 如果 `_amount == 0` 将会抛出错误 `InvalidAmount`
- 如果不是 `订阅服务的买家` 调用将会抛出错误 `UnauthService`
- 如果服务已经 `终止(Terminated)` 调用将会抛出错误 `ServiceTerminated`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient, useWalletClient, useAccount, stringToHex } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const withdraw = async (unique_id: string, to: `0x${string}` amount: bigint) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });

    try {
        const { request } = await publicClient.simulateContract({
            account: address!,
            address: payment_address,
            abi: paymentABI,
            functionName: "withdrawSecurity",
            args: [
                subscription_id,
                to,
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