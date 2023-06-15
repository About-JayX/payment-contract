# 监听所有事件

## Frontend

### 1.创建监听
::: code-group
```ts [example.ts]
import { usePublicClient } from "wagmi";
import { contractMap } from "./config.ts";

const publicClient = usePublicClient();

const unwatch = publicClient.watchEvent({
    address: [
        contractMap.payment.address,
        contractMap.usdt.address,
    ],
    onLogs: (logs) => {
        // do something with `logs`
    }
});

// unregister listener;
// unwatch();
```
```ts [config.ts]
import { getAddress } from "viem";
import { paymentABI, usdtABI } from "./contracts.abi.ts";

export const contractMap = {
    payment: {
        address: getAddress('0x000...000'),
        abi: paymentABI
    },
    usdt: {
        address: getAddress('0x000...000'),
        abi: usdtABI
    }
}
```
```ts [contracts.abi.ts]
export const paymentABI = [
    // ...
] as const

export const usdtABI = [
    // ...
] as const
```
:::
### 2.过滤事件
::: code-group
```ts [example.ts]
import { usePublicClient } from "wagmi";
import { decodeEventLog } from "viem"
import { publicClient } from "./client.ts";
import { contractMap } from "./config.ts";

const publicClient = usePublicClient();

const ignoreEvents = [
    'Approval',
    'BaseFeeChanged',
    'CurrencyAddressChanged',
    'TemplateAddressChanged'
]

const unwatch = publicClient.watchEvent({
    address: [
        contractMap.payment.address,
        contractMap.usdt.address,
    ],
    onLogs: (logs) => {
        for (const log of logs) {
            const { address, data, topics } = log;
            const config = Object.values(contractMap).find(item => item.address.toUpperCase() === address.toUpperCase());
            const abi: any = config.abi;
            const decode = decodeEventLog({
                abi: abi,
                data: data,
                topics: topics
            });
            if (ignoreEvents.includes(decode["eventName"])) continue;

            // do something with `log`
        }
    }
});

// unregister listener;
// unwatch();
```
```ts [config.ts]
import { getAddress } from "viem";
import { paymentABI, usdtABI } from "./contracts.abi.ts";

export const contractMap = {
    payment: {
        address: getAddress('0x000...000'),
        abi: paymentABI
    },
    usdt: {
        address: getAddress('0x000...000'),
        abi: usdtABI
    }
}
```
```ts [contracts.abi.ts]
export const paymentABI = [
    // ...
] as const

export const usdtABI = [
    // ...
] as const
```
:::

## Backend

### 1.创建监听
::: code-group
```ts [example.ts]
import { publicClient } from "./client.ts";
import { contractMap } from "./config.ts";

const unwatch = publicClient.watchEvent({
    address: [
        contractMap.payment.address,
        contractMap.usdt.address,
    ],
    onLogs: (logs) => {
        // do something with `logs`
    }
});

// unregister listener;
// unwatch();
```
```ts [client.ts]
import { createPublicClient, createWalletClient, http } from 'viem';
import { polygonMumbai } from 'viem/chains';

export const publicClient = createPublicClient({
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!"),
});
```
```ts [config.ts]
import { getAddress } from "viem";
import { paymentABI, usdtABI } from "./contracts.abi.ts";

export const contractMap = {
    payment: {
        address: getAddress('0x000...000'),
        abi: paymentABI
    },
    usdt: {
        address: getAddress('0x000...000'),
        abi: usdtABI
    }
}
```
```ts [contracts.abi.ts]
export const paymentABI = [
    // ...
] as const

export const usdtABI = [
    // ...
] as const
```
:::

### 2.过滤事件
::: code-group
```ts [example.ts]
import { decodeEventLog } from "viem"
import { publicClient } from "./client.ts";
import { contractMap } from "./config.ts";

const ignoreEvents = [
    'Approval',
    'BaseFeeChanged',
    'CurrencyAddressChanged',
    'TemplateAddressChanged'
]

const unwatch = publicClient.watchEvent({
    address: [
        contractMap.payment.address,
        contractMap.usdt.address,
    ],
    onLogs: (logs) => {
        for (const log of logs) {
            const { address, data, topics } = log;
            const config = Object.values(contractMap).find(item => item.address.toUpperCase() === address.toUpperCase());
            const abi: any = config.abi;
            const decode = decodeEventLog({
                abi: abi,
                data: data,
                topics: topics
            });
            if (ignoreEvents.includes(decode["eventName"])) continue;

            // do something with `log`
        }
    }
});

// unregister listener;
// unwatch();
```
```ts [client.ts]
import { createPublicClient, createWalletClient, http } from 'viem';
import { polygonMumbai } from 'viem/chains';

export const publicClient = createPublicClient({
  chain: polygonMumbai,
  transport: http("plz enter your private rpc url!"),
});
```
```ts [config.ts]
import { getAddress } from "viem";
import { paymentABI, usdtABI } from "./contracts.abi.ts";

export const contractMap = {
    payment: {
        address: getAddress('0x000...000'),
        abi: paymentABI
    },
    usdt: {
        address: getAddress('0x000...000'),
        abi: usdtABI
    }
}
```
```ts [contracts.abi.ts]
export const paymentABI = [
    // ...
] as const

export const usdtABI = [
    // ...
] as const
```
:::