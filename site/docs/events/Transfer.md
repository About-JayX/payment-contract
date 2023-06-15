# Transfer Event
> 代币转账事件

## Solidity
```solidity
event Transfer(address indexed from, address indexed to, uint256 value);
```

## Args
- from - `0x${string}` 发送方地址
- to - `0x${string}` 收款方地址
- value - `bigint` 转账数量

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 1,
  transactionIndex: 0,
  transactionHash: '0x73212eef2997cdb191e55dc64b7c842fd94f45a1414a972eb43218c51f305d14',
  blockHash: '0x36414a431e38545c079b66a2a5fa0ae9b28ac222728f394679f96f5bb461a585',
  blockNumber: 26n,
  address: '0x5fbdb2315678afecb367f032d93f642f64180aa3',
  data: '0x00000000000000000000000000000000000000000000000000000000000f4240',
  topics: [
    '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x0000000000000000000000009fe46736679d2d9a65f0992f2272de9f3c7fa6e0'
  ]
}
```
#### Decode
```js
{
  eventName: 'Transfer',
  args: {
    from: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    to: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
    value: 1000000n
  }
}
```