# setBaseFee Function
> 设置手续费率

## Solidity
```solidity
function setBaseFee(uint _baseFee) external;
```
#### Params
- _baseFee - `bigint` 手续费率
#### Return
- none

## Event
- emit [BaseFeeChanged(feeRatio)](/docs/events/BaseFeeChanged)

## Error
- 如果 `non-owner` 调用将会抛出错误 `NotRoleAuthorizedError`
- 如果 `_baseFee > 100000` 将会抛出错误 `InvalidBaseFee`

## Frontend
```yaml
# ignore
```

## Backend
::: code-group
```ts [example.ts]
import { publicClient, walletClient, account } from "./client.ts";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";
import { feeRatioConvert } from "./utils.ts";

const setFee = async () => {
    // 1% fee ratio
    const ratio = feeRatioConvert(1);
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: payment_address,
            abi: paymentABI,
            functionName: "setBaseFee",
            args: [
                ratio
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
```ts [utils.ts]
export function feeRatioConvert(percent: number) {
    return Bigint(parseInt(`${percent * 1000}`));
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