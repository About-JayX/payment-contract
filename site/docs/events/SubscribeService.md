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