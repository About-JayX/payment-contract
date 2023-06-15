# TerminateService Event
> 订阅服务终止事件

## Solidity
```solidity
event TerminateService(bytes32 indexed id, address indexed buyer, address indexed seller, uint amount, uint fee);
```

## Args
- id - `0x${string}` 订阅服务ID(Bytes32)
- buyer - `0x${string}` 用户钱包地址
- seller - `0x${string}` 商家钱包地址
- amount - `bigint` 扣除押金数量
- fee - `bigint` 手续费

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0x44a5d701188da48281cc7d98e4d9e9de01c5c3cc605af193b54c4c54f492baaf',
  blockHash: '0xa305f337210f1b536fc35849a4bc6524f4ceb1b3b60e3c8a8b364b2c5efcd375',
  blockNumber: 39n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x00000000000000000000000000000000000000000000000000000000000927c00000000000000000000000000000000000000000000000000000000000001770',
  topics: [
    '0x791675c0d02dc3407e357ad9a79ab3ea8ef0f27e9110f9e88c9e4ef056d0f133',
    '0x746573742d310000000000000000000000000000000000000000000000000000',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x00000000000000000000000070997970c51812dc3a010c7d01b50e0d17dc79c8'
  ]
}
```
#### Decode
```js
{
  eventName: 'TerminateService',
  args: {
    id: '0x746573742d310000000000000000000000000000000000000000000000000000',
    buyer: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    seller: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    amount: 600000n,
    fee: 6000n
  }
}
```