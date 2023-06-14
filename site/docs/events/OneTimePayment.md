# OneTimePayment Event
> OneTimePayment释放资金事件

## Solidity
```solidity
event OneTimePayment(bytes32 indexed id, address indexed receiver, address token, uint amount, uint fee);
```

## Args
- id - `0x${string}` 订单ID(Bytes32)
- receiver - `0x{string}` 商家地址
- token - `0x${string}` 货币合约地址
- fee - `bigint` 手续费