# WithdrawSecurity Event
> 用户从订阅服务押金中取款事件

## Solidity
```solidity
event WithdrawSecurity(bytes32 indexed id, address indexed user, uint indexed amount);
```

## Args
- id - `0x{string}` 订阅服务ID(Bytes32)
- user - `0x${string}` 用户钱包地址
- amount - `bigint` 提款金额