# Service

## Solidity
```solidity
struct Service {
    bool terminated;
    address buyer;
    address seller;
    uint security;
    uint lastConsume;
}
```
- terminated - `boolean`: 服务是否终止
- buyer - `0x${string}`: 买家地址
- seller - `0x${string}`: 商家地址
- security - `bigint`: 订阅服务押金
- lastConsume - `bigint`: 上次扣费金额