# depositSecurity Function
> 增加Payment订阅服务的押金

## Solidity
```solidity
function depositSecurity(bytes32 _id, uint _amount) external;
```
#### Params
- _id - `0x${string}` 订阅服务ID(Bytes32)
- _amount - `bigint`  增加的押金数量
#### Return
- none

## Event
- emit [DepositSecurity(id, amount)](/docs/events/DepositSecurity)

## Error
- 如果 `_id == bytes32(0)` 将会抛出错误 `InvalidServiceID`
- 如果 `_amount == 0` 将会抛出错误 `InvalidAmount`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient, useWalletClient, useAccount, stringToHex } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const deposit = async (unique_id: string, amount: bigint) => {
    const subscription_id = stringToHex(unique_id, { size: 32 });

    try {
        const { request } = await publicClient.simulateContract({
            account: address!,
            address: payment_address,
            abi: paymentABI,
            functionName: "depositSecurity",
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