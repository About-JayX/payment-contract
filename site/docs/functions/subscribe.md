# subscribe Function
> 建立用户和商家的订阅服务

## Solidity
```solidity
function subscribe(bytes32 _id, address _token, address _buyer, address _seller) external;
```
### params
- subscription id - `0x${string}`
- token address - `0x${string}`
- buyer address - `0x${string}`
- seller address - `0x${string}`
### Return
- none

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

const subscribe = async (unique_id: string, buyer: string, seller: string) => {
    const subscription_id = stringToHex(unique_id);
    try {
        const { request } = await publicClient.simulateContract({
            account,
            address: payment_address,
            abi: paymentABI,
            functionName: "subscribe",
            args: [
                subscription_id,
                usdt_address,
                getAddress(buyer),
                getAddress(seller)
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