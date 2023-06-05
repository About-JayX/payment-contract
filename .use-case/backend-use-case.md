# Backend use case

* Install dependency
```shell
npm i viem
// or
yarn add viem
```

* Get a private RPC endpoint
```yaml
#It is not recommended to use the public rpc endpoint on the backend, so you need to register your personal rpc endpoint through a third-party service provider

google doc tutorial:
https://docs.google.com/document/d/1QpZbH9Oo5FjiwtjG7ql8kzN0u19xWcq0Ln-8GJj2p6g
```

* Init client
publicClient:
```typescript
const publicWallet = createPublicClient({ 
  chain: polygonMumbai,
  transport: http(`https://polygon-mumbai.g.alchemy.com/v2/${API_KEY}`)
});
```
walletClient:
```typescript
// Import wallet by mnemonic
// 通过助记词导入钱包
const account = mnemonicToAccount('12-word mnemonic from .env');
// Import wallet by private key
// 通过私钥导入钱包
const account = privateKeyToAccount('private key from .env');

const walletClient = createWalletClient({
  // Choose one of two wallet account import methods
  // 上面两种钱包账户导入方式二选一
  account,
  chain: polygonMumbai,
  // Private RPC endpoint
  // 私人RPC节点
  transport: http(`https://polygon-mumbai.g.alchemy.com/v2/${API_KEY}`)
});

// 获取钱包地址
const [account] = await walletClient.getAddresses();
```

## Listen events

### 0) Events that need to be monitored
### 0) 需要监听的事件

USDT event:
```typescript
// eventName: 'Transfer'
// args:
//  from  - `0x{string}` - 发送者地址
//  to    - `0x{string}` - 接收者地址
//  value - bigint - 转账金额
Transfer(from, to, value);
```

Payment event:
```typescript
// 用户账户类型发生变化的事件
// eventName: 'AccountTypeChange'
// args:
//  user        - `0x{string}` - 用户地址
//  accountType - number - 账户类型(0： personal, 1: business)
AccountTypeChange(user, accountType);
// 用户和商家达成订阅关系的事件
// eventName: 'SubscribeService'
// args:
//  id      - bytes32 - 订阅ID(订单号)
//  buyer   - `0x{string}` - 用户地址
//  seller  - `0x{string}` - 商家地址
//  deposit - bigint - 押金
SubscribeService(id, buyer, seller, deposit);
// 用户和商家解除订阅关系的事件
// eventName: 'TerminateService'
// args:
//  id       - bytes32 - 订阅ID(订单号)
//  operator - `0x{string}` - 操作人地址
//  buyer    - `0x{string}` - 用户地址
//  seller   - `0x{string}` - 商家地址
//  amount   - bigint - 扣除的押金
TerminateService(id, operator, buyer, seller, amount);
// 用户存款的事件
// eventName: 'DepositBalance'
// args:
//  user   - `0x{string}` - 用户地址
//  amount - bigint - 存款的金额
DepositBalance(user, amount);
// 用户提款的事件
// eventName: 'WithdrawBalance'
// args:
//  user   - `0x{string}` - 用户地址
//  amount - bigint - 提款的金额
WithdrawBalance(user, amount);
// 增加订阅服务押金的事件
// eventName: 'DepositSecurity'
// args:
//  id     - bytes32 - 订阅ID(订单号)
//  amount - bigint - 增加的押金数量
DepositSecurity(id, amount);
// 从订阅押金提款的事件
// eventName: 'WithdrawSecurity'
// args:
//  id     - bytes32 - 订阅ID(订单号)
//  user   - `0x{string}` - 提款人地址
//  amount - bigint - 提款的金额
WithdrawSecurity(id, user, amount);
// 一次性支付释放资金给商家的事件
// eventName: 'ReceivePayment'
// args:
//  id     - bytes32 - 订阅ID(订单号)
//  user   - `0x{string}` - 提款人地址
//  token  - 代币地址
//  amount - bigint - 提款的金额
OneTimePayment(id, user, token amount);
```

### 1) Start listening from the latest block
### 1) 从最新的区块开始监听事件

Code:
```typescript
const contract_abi: { [key: string]: any } = {};
contract_abi["USDT_ADDRESS"] = usdtAbi;
contract_abi["PAYMENT_ADDRESS"] = paymentAbi;

const unwatch = publicClient.watchEvent({
    address: [
        getAddress("USDT_ADDRESS"),
        getAddress("PAYMENT_ADDRESS")
    ],
    onLogs: (logs) => {
        // 通常会将数据先存入redis
        // 让其他服务来解析处理这些数据放入SQL中
        // 来保证不阻塞监听
        for (const log of logs) {
            const txHash = log["transactionHash"];
            const logIndex = log["logIndex"];
            // key: value
            // txHash-logIndex : log
            // 推荐这样存入redis
            // 因为同一个 txHash 下会有相同 eventName 不同 args 的事件
            // logIndex 用来保证不会重复存入同一个 event
        }

        // 这下面代码是从 Redis 取出数据如何解析 logs
        // Parse event logs
        // 解析 event logs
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
  args: { user: '0xB848F28A09943303c89EA5a6b66D45287AD745f9', accountType: 1n }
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
    id: '0x48656c6c6f2c204574686572732e6a7321000000000000000000000000000000',
    buyer: '0x3869E25C9F93a9d48D769e000A2bC603f4991a98',
    seller: '0xB848F28A09943303c89EA5a6b66D45287AD745f9',
    deposit: 1000000n
  }
}
```

### 2) Get the block log that has not been monitored
### 2) 获取没有被监听到的区块事件日志
> Because the listener listens from the latest block by default, it is necessary to obtain unlistened logs when the server is down or other problems occur

> 因为监听器默认从最新的块开始监听，所以当服务器宕机或者出现其他问题时，需要获取之前没有被监听到的事件日志

Code:
```typescript
const contract_abi: { [key: string]: any } = {};
contract_abi["USDT_ADDRESS"] = usdtAbi;
contract_abi["PAYMENT_ADDRESS"] = paymentAbi;

// latest block
// 获取最新的区块
const latestBlock = await publicClient.getBlockNumber();
const filter = await publicClient.createEventFilter({
    address: [
        getAddress("USDT_ADDRESS"),
        getAddress("PAYMENT_ADDRESS")
    ],
    // fromBlock 就是从哪个区块开始监听
    // 需要从 Redis 或者其他存储数据的地方获取上一次backend停止服务之前监听到的区块高度(blockNumber)
    fromBlock: 35689630n,
    toBlock: latestBlock,
});

const logs = await publicClient.getFilterLogs({
    filter
});

// 通常会将数据先存入redis
// 让其他服务来解析处理这些数据放入SQL中
// 来保证不阻塞监听
for (const log of logs) {
    const txHash = log["transactionHash"];
    const logIndex = log["logIndex"];
    // key: value
    // txHash-logIndex : log
    // 推荐这样存入redis
    // 因为同一个 txHash 下会有相同的 event
    // logIndex 用来保证不重复存入相同的 event
}

// 这下面代码是从 Redis 取出数据如何解析 logs
// Parse event logs
// 解析 event logs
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
    // const eventName = decode["eventName"];
}
```
Return:
```yaml
--------------------
tx: 0xeb5182308ae0a65791111ea7d5eb3687269261276f55366f87840bf23b754f14
{
  eventName: 'AccountTypeChange',
  args: { user: '0xB848F28A09943303c89EA5a6b66D45287AD745f9', accountType: 1n }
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
    id: '0x48656c6c6f2c204574686572732e6a7321000000000000000000000000000000',
    buyer: '0x3869E25C9F93a9d48D769e000A2bC603f4991a98',
    seller: '0xB848F28A09943303c89EA5a6b66D45287AD745f9',
    deposit: 1000000n
  }
}
```

## Read functions

* getPredictAddress (Payment contract)
> 通过订单号获取收款地址
```typescript
//------------ solidity code ------------//
function getPredictAddress(bytes32 _id) external view returns (address)

//------------ backend code ------------//
const id = toHex("123456", { size: 32 });
const predictAddress = await walletClient.readContract({
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "getPredictAddress",
    args: [
        id
    ]
});
console.log(`address: ${predictAddress}`);
```

## Write functions

* subscribe (Payment contract)
> 将用户和商家达成订阅关系
```typescript
//------------ solidity code ------------//
function subscribe(bytes32 _id, address _token, address _buyer, address _seller) external

//------------ backend code ------------//
const id = toHex("123456", { size: 32 }); // 订单号
const token = getAddress("0x000...000"); // USDT 地址
const buyer = getAddress("0x000...000"); // 买家地址
const seller = getAddress("0x000...000"); // 卖家地址

const [account] = await walletClient.getAddresses();

const { request } = await publicClient.simulateContract({
    account: account,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "subscribe",
    args: [
        id,
        token,
        buyer,
        seller
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* settle (Payment contract)
> 将一次性支付的资金释放给商家
```typescript
//------------ solidity code ------------//
function settle(bytes32 _id, address _token, address _business) external

//------------ backend code ------------//
const id = toHex("123456", { size: 32 }); // 订单号
const business = getAddress("0x000...000"); // 商家地址

const [account] = await walletClient.getAddresses();

const { request } = await publicClient.simulateContract({
    account: account,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "settle",
    args: [
        id,
        token,
        business
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* setUSDTAddress (Payment contract)
> 设置USDT token的合约地址(可忽略)
```typescript
//------------ solidity code ------------//
// _addr - usdt contract address
function setUSDTAddress(address _addr) external

//------------ backend code ------------//
const usdt_address = getAddress("0x000...000");

const [account] = await walletClient.getAddresses();

const { request } = await publicClient.simulateContract({
    account: account,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "setUSDTAddress",
    args: [
        usdt_address
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* setAccountType (Payment contract)
> 设置用户的账户类型
```typescript
//------------ solidity code ------------//
// _user - user wallet address
// _type - account type (number)
// AccountType.Personal -> 0
// AccountType.Business -> 1
function setAccountType(address _user, AccountType _type) external

//------------ backend code ------------//
const user_address = getAddress("0x000...000");

const [account] = await walletClient.getAddresses();

const { request } = await publicClient.simulateContract({
    account: account,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "setAccountType",
    args: [
        user_address,
        1
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* terminateByOwner (Payment contract)
> 终止某个订阅
```typescript
//------------ solidity code ------------//
// _id - subscription id
function terminateByOwner(bytes32 _id, uint _amount) external

//------------ backend code ------------//
const subscription_id = toHex("123456", { size: 32 });
const amount = parseUnits('50', 6);

const [account] = await walletClient.getAddresses();

const { request } = await publicClient.simulateContract({
    account: account,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "terminateByOwner",
    args: [
        subscription_id,
        amount
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```

* billing (Payment contract)
> 从订阅服务中扣款
```typescript
//------------ solidity code ------------//
// _ids - subscription id list(订单号列表)
// _amounts - bill amount list
function billing(bytes32[] calldata _ids, uint[] calldata _amounts) external

//------------ backend code ------------//
const ids = [toHex("123456", { size: 32 }), toHex("abcd", { size: 32 });];
const amounts = [parseUnits('10', 6), parseUnits('20', 6)];

const [account] = await walletClient.getAddresses();

const { request } = await publicClient.simulateContract({
    account: account,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "billing",
    args: [
        ids,
        amounts
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("successful!");
```