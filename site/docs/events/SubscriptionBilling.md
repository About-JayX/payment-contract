# SubscriptionBilling Event
> 订阅服务账单扣款事件

## Solidity
```solidity
event SubscriptionBilling(bytes32[] ids, uint[] amounts, uint[] fees);
```

## Args
- ids - `0x${string}[]` 订单ID列表(Bytes32)
- amounts - `bigint[]` 扣款金额列表
- fees - `bigint[]` 手续费列表