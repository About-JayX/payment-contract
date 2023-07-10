# withdrawBalance Function
> 从Payment账户余额中取款

## Solidity
```solidity
function withdrawBalance(address _to, uint _amount) external;
```
#### Params
- _to - `0x${string}` 提款地址
- _amount - `bigint`
#### Return
- none


## Event
- emit [WithdrawBalance(user, to, amount)](/docs/events/WithdrawBalance)

## Error
- 如果 `_amount == 0` 将会抛出错误 `InvalidAmount`
- 如果 `_amount` 大于 `用户可取款金额` 将会抛出错误 `InsufficientBalance`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient, useWalletClient, useAccount } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const withdraw = async (to: `0x${string}`, amount: bigint) => {
    try {
        const { request } = await publicClient.simulateContract({
            account: address!,
            address: payment_address,
            abi: paymentABI,
            functionName: "withdrawBalance",
            args: [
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