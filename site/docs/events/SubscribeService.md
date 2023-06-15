# SubscribeService Event
> 订阅服务达成事件

## Solidity
```solidity
event SubscribeService(bytes32 indexed id, address indexed buyer, address indexed seller, uint security);
```

## Args
- id - `0x${string}` 订阅服务ID(Bytes32)
- buyer - `0x${string}` 用户钱包地址
- seller - `0x${string}` 商家钱包地址
- security - `bigint` 押金金额

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 1,
  transactionIndex: 0,
  transactionHash: '0xbd1de1c86ff0e9d62ca7009829b0ecf8f62351d17a4832fa3e75059219d1ba10',
  blockHash: '0x857c8758ba7505812268e4eff7bea1179119fb68d02cdb8a3692d9c43fd1f678',
  blockNumber: 33n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x00000000000000000000000000000000000000000000000000000000000f4240',
  topics: [
    '0xd39ee8fa2112e072480c51580c97542b5abe1cd0f30854de1b279e5b9eb4fbec',
    '0x746573742d310000000000000000000000000000000000000000000000000000',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x00000000000000000000000070997970c51812dc3a010c7d01b50e0d17dc79c8'
  ]
}
```
#### Decode
```js
{
  eventName: 'SubscribeService',
  args: {
    id: '0x746573742d310000000000000000000000000000000000000000000000000000',
    buyer: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    seller: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    security: 1000000n
  }
}
```