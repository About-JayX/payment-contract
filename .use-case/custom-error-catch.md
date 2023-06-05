# Custom error catch example

## 捕获调用 `setPayment` 函数传入参数 `zero-address` 时智能合约反馈的 `AddressIsZero` 错误
Code:
```solidity
function setPayment(address _addr) external onlyOwner() {
    if (_addr == address(0)) revert AddressIsZero();
    payment = _addr;
}
```
```typescript
const main = async () => {

    const [account] = await walletClient.getAddresses();

    try {
        // 创建模拟请求
        const { request } = await publicClient.simulateContract({
            account: account, // 调用合约的账户地址
            address: order_factory_address,
            abi: orderFactoryAbi,
            functionName: "setImplementation",
            args: [
                ethers.constants.AddressZero as `0x${string}`
            ]
        });

        const txhash = await walletClient.writeContract(request);

        await publicClient.waitForTransactionReceipt({
            hash: txhash
        });

    } catch (err: any) {
        if (err instanceof BaseError) {
            if (err.cause instanceof ContractFunctionRevertedError) {
                const cause: ContractFunctionRevertedError = err.cause;
                const errorName = cause.data?.errorName ?? "";
                // do something with `errorName`
                console.log(`error name: ${errorName}`);
            }
        }
        
        console.log(`error reason: ${err.cause.reason}`);
    }
}
```
result:
```yaml
error name: AddressIsZero
```