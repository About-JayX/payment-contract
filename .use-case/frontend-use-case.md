# Frontend use case

### Payment Contract
> Read functions

* getPredictAddress
```typescript
//------------ solidity code ------------//
function getPredictAddress(bytes32 _id) external view returns (address)

//------------ react code ------------//
const publicClient = usePublicClient();

const subscription_id = toHex("123456", { size: 32 });
const predictAddress = await publicClient.readContract({
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "getPredictAddress",
    args: [
        subscription_id
    ]
});
```

* getAccountType
```typescript
//------------ solidity code ------------//

// AccountType.Personal -> 0
// AccountType.Business -> 1
function getAccountType(address _user) external view returns (AccountType)

//------------ react code ------------//
const publicClient = usePublicClient();
const { address } = useAccount();

// accountType - number
const accountType = await publicClient.readContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getAccountType",
    args: [
        address!
    ]
});
```

* getUserAccount
```typescript
//------------ solidity code ------------//
function getUserAccount(address _user) external view returns (Account memory)

//------------ react code ------------//
const publicClient = usePublicClient();
const { address } = useAccount();

// accountType - number
// balance - bigint
const { accountType, balance } = await publicClient.readContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getUserAccount",
    args: [
        address!
    ]
});
```

* getService
```typescript
//------------ solidity code ------------//
function getService(bytes32 _id) external view returns (Service memory)

//------------ react code ------------//
const publicClient = usePublicClient();

// end - boolean
// buyer - string
// seller - string
// security - bigint
// lastConsume - bigint
const { end, buyer, seller, security, lastConsume } = await publicClient.readContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getService",
    args: [
        SUBSCRIPTION_ID
    ]
});
```

* getWithdrawSecurityQuota
```typescript
//------------ solidity code ------------//
function getWithdrawSecurityQuota(bytes32 _id) external view returns (uint)

//------------ react code ------------//
const publicClient = usePublicClient();

// quota - bigint
const quota = await publicClient.readContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getWithdrawSecurityQuota",
    args: [
        SUBSCRIPTION_ID
    ]
});
```

> Write functions

* withdrawBalance
```typescript
//------------ solidity code ------------//
function withdrawBalance(uint _amount) external

//------------ react code ------------//
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const { request } = await publicClient.simulateContract({
    account: address,
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "withdrawBalance",
    args: [
        // parseUnits("10000", 6)
        WITHDRAW_AMOUNT
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log('withdraw success!');
```

* depositBalance
```typescript
//------------ solidity code ------------//
function depositBalance(uint _amount) external

//------------ react code ------------//
const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const usdt_address = getAddress("0x000....000");
const payment_address = getAddress("0x000...000");
// deposit_amount -> 100_000_000 -> 100 usdt
const deposit_amount = parseUnits('100', 6);

// Get the amount of user usdt balance
// Get the amount of user approve usdt to the contract
// [!] This step can cache the approve amount in advance when the user connects to the wallet
const balance = await publicClient.readContract({
    address: usdt_address,
    abi: USDT_CONTRACT_ABI,
    functionName: "balanceOf",
    args: [
        address!
    ]
});
const allowance = await publicClient.readContract({
    address: usdt_address,
    abi: USDT_CONTRACT_ABI,
    functionName: "allowance",
    args: [
        address!,
        payment_address
    ]
});

if (balance < deposit_amount) {
    console.log("Insufficient balance!");
    return;
}

if (allowance < deposit_amount) {
    const { request } = await publicClient.simulateContract({
        account: address,
        address: usdt_address,
        abi: USDT_CONTRACT_ABI,
        functionName: "approve",
        args: [
            address!,
            BigInt(Number.MAX_SAFE_INTEGER)
        ]
    });

    const txHash = await walletClient?.writeContract(request);

    await publicClient.waitForTransactionReceipt({
        hash: txHash
    });
}

const { request } = await publicClient.simulateContract({
    account: address,
    address: payment_address,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "depositBalance",
    args: [
        deposit_amount
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("deposit successful!");
```

* depositSecurity
```typescript
//------------ solidity code ------------//
function depositSecurity(bytes32 _id, uint _amount) external

//------------ react code ------------//
const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const usdt_address = getAddress("0x000....000");
const payment_address = getAddress("0x000...000");
// deposit_amount -> 100_000_000 -> 100 usdt
const deposit_amount = parseUnits('100', 6);

// Get the amount of user usdt balance
// Get the amount of user approve usdt to the contract
// [!] This step can cache the approve amount in advance when the user connects to the wallet
const balance = await publicClient.readContract({
    address: usdt_address,
    abi: USDT_CONTRACT_ABI,
    functionName: "balanceOf",
    args: [
        address!
    ]
});
const allowance = await publicClient.readContract({
    address: usdt_address,
    abi: USDT_CONTRACT_ABI,
    functionName: "allowance",
    args: [
        address!,
        payment_address
    ]
});

if (balance < deposit_amount) {
    console.log("Insufficient balance!");
    return;
}

if (allowance < deposit_amount) {
    const { request } = await publicClient.simulateContract({
        account: address,
        address: usdt_address,
        abi: USDT_CONTRACT_ABI,
        functionName: "approve",
        args: [
            address!,
            BigInt(Number.MAX_SAFE_INTEGER)
        ]
    });
    const txHash = await walletClient?.writeContract(request);

    await publicClient.waitForTransactionReceipt({
        hash: txHash
    });
}

const subscription_id = toHex("123456", { size: 32 });
//It is necessary to determine whether the subscription id is valid before calling
const { request } = await publicClient.simulateContract({
    account: address,
    address: payment_address,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "depositSecurity",
    args: [
        subscription_id,
        deposit_amount
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("deposit successful!");
```

* withdrawBalance
```typescript
//------------ solidity code ------------//
function withdrawBalance(uint _amount) external

//------------ react code ------------//
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const withdraw_amount = parseUnits('100', 6);

const { request } = await publicClient.simulateContract({
    account: address,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "withdrawBalance",
    args: [
        withdraw_amount
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("withdraw successful!");
```

* withdrawSecurity
```typescript
//------------ solidity code ------------//
function withdrawSecurity(bytes32 _id, uint _amount) external

//------------ react code ------------//
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const subscription_id = toHex("123456", { size: 32 });
const amount = 100_000_000n;

const { request } = await publicClient.simulateContract({
    account: address,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "withdrawSecurity",
    args: [
        subscription_id,
        amount
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("withdraw successful!");
```

* terminateByBusiness
```typescript
//------------ solidity code ------------//
function terminateByBusiness(bytes32 _id, uint _amount) external

//------------ react code ------------//
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const subscription_id = toHex("123456", { size: 32 });
const amount = parseUnits('50', 6);

const { request } = await publicClient.simulateContract({
    account: address,
    address: PAYMENT_ADDRESS,
    abi: PAYMENT_CONTRACT_ABI,
    functionName: "terminateByBusiness",
    args: [
        subscription_id,
        amount
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});

console.log("terminate successful!");
```

### USDT(ERC20) Contract
> Read functions

* balanceOf
```typescript
//------------ solidity code ------------//
function balanceOf(address account) external view returns (uint256)

//------------ react code ------------//
const publicClient = usePublicClient();

const balance = await publicClient.readContract({
    address: USDT_ADDRESS,
    abi: USDT_CONTRACT_ABI,
    functionName: "balanceOf",
    args: [
        USER_WALLET_ADDRESS
    ]
});
```

> Write functions

* transfer
```typescript
//------------ solidity code ------------//
function transfer(address to, uint256 amount) external returns (bool)

//------------ react code ------------//
const publicClient = usePublicClient();
const { data: walletClient } = useWalletClient();
const { address } = useAccount();

const { request } = await publicClient.simulateContract({
    account: address,
    address: USDT_ADDRESS,
    abi: USDT_CONTRACT_ABI,
    functionName: "transfer",
    args: [
        TO_ADDRESS,
        TOKEN_AMOUNT
    ]
});

const txHash = await walletClient?.writeContract(request);

await publicClient.waitForTransactionReceipt({
    hash: txHash
});
```