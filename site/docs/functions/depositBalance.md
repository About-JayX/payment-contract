# depositBalance Function
> 存款至Payment账户余额

## Solidity
```solidity
function depositBalance(uint _amount) external;
```
#### Params
- amount - `bigint` 存款金额
#### Return
- none

## Event
- emit [DepositBalance(user, amount)](/docs/events/DepositBalance)

## Error
- 如果 `amount == 0` 将会抛出错误 `InvalidAmount`

## Frontend
::: code-group
```tsx [example.tsx]
import { usePublicClient, useWalletClient, useAccount } from "wagmi";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";

const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const deposit = async (amount: bigint) => {
    try {
        const { request } = await publicClient.simulateContract({
            account: address!,
            address: payment_address,
            abi: paymentABI,
            functionName: "depositBalance",
            args: [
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