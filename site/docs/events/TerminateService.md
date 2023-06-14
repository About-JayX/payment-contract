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