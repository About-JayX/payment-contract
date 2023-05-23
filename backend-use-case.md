# Frontend use case

* Install dependency
```shell
npm i viem
// or
yarn add viem
```

* Get a private RPC provider
```yaml
#It is not recommended to use the public rpc endpoint on the backend, so you need to register your personal rpc endpoint through a third-party service provider

google doc tutorial:
https://docs.google.com/document/d/1QpZbH9Oo5FjiwtjG7ql8kzN0u19xWcq0Ln-8GJj2p6g
```

## Listen events

### 1) Start listening from the latest block

Code:
```typescript
const account = mnemonicToAccount('12-word mnemonic from .env');

const walletClient = createWalletClient({
  account,
  chain: polygonMumbai,
  transport: http(`https://polygon-mumbai.g.alchemy.com/v2/${API_KEY}`)
});

const contract_abi: { [key: string]: any } = {};
contract_abi["0xef8ce53e7a0d7e7b3d4b20d4247ff3234e2ffe44"] = usdtAbi;
contract_abi["0xc0d9064d268b6f712f63f1f2a3ef34493bc1d295"] = paymentAbi;
contract_abi["0x20f60782e19f4aa798a9f8c58c601f6751c71f4c"] = orderFactoryAbi;

const unwatch = publicClient.watchEvent({
    address: [
        // usdt address
        getAddress("0xef8ce53e7a0d7e7b3d4b20d4247ff3234e2ffe44"),
        // payment address
        getAddress("0xc0d9064d268b6f712f63f1f2a3ef34493bc1d295"),
        // order factory address
        getAddress("0x20f60782e19f4aa798a9f8c58c601f6751c71f4c")
    ],
    onLogs: (logs) => {
        for (const log of logs) {
            const abi = contract_abi[log["address"]];
            const data = log["data"];
            const topics = log["topics"];
            const decode = decodeEventLog({
                abi: abi,
                data: data,
                topics: topics
            });

            console.log("--------------------");
            console.log(`tx: ${log["transactionHash"]}`);
            console.log(decode);
        }
    }
});

// cancel listen
// unwatch();

console.log("done!");
```
Return:
```yaml
--------------------
tx: 0xeb5182308ae0a65791111ea7d5eb3687269261276f55366f87840bf23b754f14
{
  eventName: 'AccountTypeChange',
  args: { user: '0xB848F28A09943303c89EA5a6b66D45287AD745f9', level: 1n }
}
--------------------
tx: 0x12516b6acfa9662e6c45c4438affb876f2a660c8c7720c872b4bda9531822466
{
  eventName: 'Transfer',
  args: {
    from: '0x3869E25C9F93a9d48D769e000A2bC603f4991a98',
    to: '0x2deE1Cc4e898ac2a13A73c77bb2c40463Bf276A7',
    value: 1000000n
  }
}
--------------------
tx: 0x4c39e994489241a240e13f9d33fb617db80afe75ac429050b5c5a89c287f81da
{
  eventName: 'SubscribeService',
  args: {
    id: 233n,
    buyer: '0x3869E25C9F93a9d48D769e000A2bC603f4991a98',
    seller: '0xB848F28A09943303c89EA5a6b66D45287AD745f9',
    deposit: 1000000n
  }
}
```

### 2) Get the block log that has not been monitored
> Because the listener listens from the latest block by default, it is necessary to obtain unlistened logs when the server is down or other problems occur

Code:
```typescript
const account = mnemonicToAccount('12-word mnemonic from .env');

const walletClient = createWalletClient({
  account,
  chain: polygonMumbai,
  transport: http(`https://polygon-mumbai.g.alchemy.com/v2/${API_KEY}`)
});

const contract_abi: { [key: string]: any } = {};
contract_abi["0xef8ce53e7a0d7e7b3d4b20d4247ff3234e2ffe44"] = usdtAbi;
contract_abi["0xc0d9064d268b6f712f63f1f2a3ef34493bc1d295"] = paymentAbi;
contract_abi["0x20f60782e19f4aa798a9f8c58c601f6751c71f4c"] = orderFactoryAbi;

// latest block
const blockNumber = await publicClient.getBlockNumber();
const filter = await publicClient.createEventFilter({
    address: [
        // usdt address
        getAddress("0xef8ce53e7a0d7e7b3d4b20d4247ff3234e2ffe44"),
        // payment address
        getAddress("0xc0d9064d268b6f712f63f1f2a3ef34493bc1d295"),
        // order factory address
        getAddress("0x20f60782e19f4aa798a9f8c58c601f6751c71f4c")
    ],
    // fromBlock = The block deployed by the payment contract
    fromBlock: 35689630n,
    toBlock: blockNumber,
});

const logs = await publicClient.getFilterLogs({
    filter
});

for (const log of logs) {
    const abi = contract_abi[log["address"]];
    const data = log["data"];
    const topics = log["topics"];

    const decode = decodeEventLog({
        abi: abi,
        data: data,
        topics: topics
    });

    console.log("--------------------");
    console.log(`tx: ${log["transactionHash"]}`);
    console.log(decode);
}
```
Return:
```yaml
--------------------
tx: 0xeb5182308ae0a65791111ea7d5eb3687269261276f55366f87840bf23b754f14
{
  eventName: 'AccountTypeChange',
  args: { user: '0xB848F28A09943303c89EA5a6b66D45287AD745f9', level: 1n }
}
--------------------
tx: 0x12516b6acfa9662e6c45c4438affb876f2a660c8c7720c872b4bda9531822466
{
  eventName: 'Transfer',
  args: {
    from: '0x3869E25C9F93a9d48D769e000A2bC603f4991a98',
    to: '0x2deE1Cc4e898ac2a13A73c77bb2c40463Bf276A7',
    value: 1000000n
  }
}
--------------------
tx: 0x4c39e994489241a240e13f9d33fb617db80afe75ac429050b5c5a89c287f81da
{
  eventName: 'SubscribeService',
  args: {
    id: 233n,
    buyer: '0x3869E25C9F93a9d48D769e000A2bC603f4991a98',
    seller: '0xB848F28A09943303c89EA5a6b66D45287AD745f9',
    deposit: 1000000n
  }
}
```

## Write functions

* setUSDTAddress
```typescript
//------------ solidity code ------------//
// _addr - usdt contract address
function setUSDTAddress(address _addr) external

//------------ backend code ------------//
// mnemonic example: legal winner thank year wave sausage worth useful legal winner thank yellow
const account = mnemonicToAccount('12-word mnemonic from .env');

const walletClient = createWalletClient({
  account,
  chain: polygonMumbai,
  transport: http(`https://polygon-mumbai.g.alchemy.com/v2/${API_KEY}`)
});

const usdt_address = getAddress("0x000...000");
const txHash = await walletClient?.writeContract({
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "setUSDTAddress",
    args: [
        usdt_address
    ]
});
await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* setAccountType
```typescript
//------------ solidity code ------------//
// _user - user wallet address
// _type - account type (number)
// AccountType.Personal -> 0
// AccountType.Business -> 1
function setAccountType(address _user, AccountType _type) external

//------------ backend code ------------//
const walletClient = ...;

const user_address = getAddress("0x000...000");
const txHash = await walletClient?.writeContract({
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "setAccountType",
    args: [
        user_address,
        1
    ]
});
await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* terminateByOwner
```typescript
//------------ solidity code ------------//
// _id - subscription id
function terminateByOwner(uint _id, uint _amount) external

//------------ backend code ------------//
const walletClient = ...;

const subscription_id = BigInt(123456);
const amount = parseUnits('50', 6);

const txHash = await walletClient?.writeContract({
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "terminateByOwner",
    args: [
        subscription_id,
        amount
    ]
});

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* billing
```typescript
//------------ solidity code ------------//
// _ids - subscription id list
// _amounts - bill amount list
function billing(uint[] calldata _ids, uint[] calldata _amounts) external

//------------ backend code ------------//
const walletClient = ...;

const ids = [BigInt(1), BigInt(2)];
const amounts = [parseUnits('10', 6), parseUnits('20', 6)];

const txHash = await walletClient?.writeContract({
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "billing",
    args: [
        ids,
        amounts
    ]
});

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```