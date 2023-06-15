# setUserFeeDiscount Function
> 设置用户手续费折扣率

## Solidity
```solidity
function setUserFeeDiscount(address _user, uint _discount) external;
```
#### Params
- _user - `0x${string}` 用户钱包地址
- _discount - `bigint`  手续费折扣
#### Return
- none

## Event
- emit [FeeDiscountChanged(user, feeDiscount)](/docs/events/FeeDiscountChanged)

## Error
- 如果 `non-owner` 调用将会抛出错误 `NotRoleAuthorizedError`
- 如果 `_discount > 100` 将会抛出错误 `InvalidFeeDiscount`

## Frontend
```yaml
# ignore
```

## Backend
::: code-group
```ts [example.ts]
import { getAddress } from 'viem';
import { publicClient, walletClient, account } from "./client.ts";
import { payment_address } from "./addresses.ts";
import { paymentABI } from "./payment.abi.ts";
import { discountRatioConvert } from "./utils.ts";

const setDiscount = async (user: string) => {
    const addr = getAddress(user);
    // 8.8 discount (88折)
    const ratio = discountRatioConvert(8.8);
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: payment_address,
            abi: paymentABI,
            functionName: "setUserFeeDiscount",
            args: [
                addr,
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
export function discountRatioConvert(percent: number) {
    return Bigint(parseInt(`${percent * 10}`));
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