# DepositBalance Event
> 用户存款事件

## Solidity
```solidity
event DepositBalance(address indexed user, uint indexed amount);
```

## Args
- user - `0x${string}` 用户钱包地址
- amount - `bigint` 存款金额

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 2,
  transactionIndex: 0,
  transactionHash: '0x73212eef2997cdb191e55dc64b7c842fd94f45a1414a972eb43218c51f305d14',
  blockHash: '0x36414a431e38545c079b66a2a5fa0ae9b28ac222728f394679f96f5bb461a585',
  blockNumber: 26n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x',
  topics: [
    '0x5e02bd8ba903731f537e6734b44156bb79aa95593259849957d5adc380ceb641',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x00000000000000000000000000000000000000000000000000000000000f4240'
  ]
}
```
#### Decode
```js
{
  eventName: 'DepositBalance',
  args: {
    user: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    amount: 1000000n
  }
}
```