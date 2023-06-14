# terminateByBusiness Function
> 商家终止订阅服务

## Solidity
```solidity
function terminateByBusiness(bytes32 _id, uint _amount) external;
```
### params
- subscription id - `0x${string}`
- amount - `bigint`
### Return
- none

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
    const subscription_id = stringToHex(unique_id);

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