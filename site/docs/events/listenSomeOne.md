# 监听某个事件

## Reference
- [watchContractEvent](https://viem.sh/docs/contract/watchContractEvent.html)

## Frontend

### 1.创建监听
::: code-group
```ts [example.ts]
import { usePublicClient } from "wagmi";
import { contractMap } from "./config.ts";

const publicClient = usePublicClient();

const unwatch = publicClient.watchContractEvent({
    address: contractMap.usdt.address,
    abi: contractMap.usdt.abi,
    eventName: "Transfer"
    onLogs: (logs) => {
        // do something with `logs`

        // if only listen once
        // unwatch();
    }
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

### 2.解析事件
::: code-group
```ts [example.ts]
import { usePublicClient } from "wagmi";
import { decodeEventLog } from "viem";
import { contractMap } from "./config.ts";

const publicClient = usePublicClient();

const unwatch = publicClient.watchContractEvent({
    address: contractMap.usdt.address,
    abi: contractMap.usdt.abi,
    eventName: "Transfer"
    onLogs: (logs) => {
        const { data, topics } = log;
        const decode = decodeEventLog({
            abi: contractMap.usdt.abi,
            data: data,
            topics: topics
        });
        // do something with `decode`

        // if only listen once
        // unwatch();
    }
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

## Backend

### 1.创建监听
::: code-group
```ts [example.ts]
import { publicClient } from "./client.ts";
import { contractMap } from "./config.ts";

const unwatch = publicClient.watchContractEvent({
    address: contractMap.usdt.address,
    abi: contractMap.usdt.abi,
    eventName: 'Transfer',
    onLogs: (logs) => {
        // do something with `logs`

        // if only listen once
        // unwatch();
    }
});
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

### 2.解析事件
::: code-group
```ts [example.ts]
import { decodeEventLog } from "viem";
import { publicClient } from "./client.ts";
import { contractMap } from "./config.ts";

const unwatch = publicClient.watchContractEvent({
    address: contractMap.usdt.address,
    abi: contractMap.usdt.abi,
    eventName: 'Transfer',
    onLogs: (logs) => {
        const { data, topics } = log;
        const decode = decodeEventLog({
            abi: contractMap.usdt.abi,
            data: data,
            topics: topics
        });
        // do something with `decode`

        // if only listen once
        // unwatch();
    }
});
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