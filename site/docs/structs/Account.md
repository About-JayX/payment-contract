# Account

## Solidity
```solidity
struct Account {
    AccountType accountType;
    uint balance;
    uint feeDiscount;
}
```
- AccountType - [AccountType](/docs/structs/AccountType): 用户账户类型
- balance - `bigint`: 用户账户余额
- feeDiscount - `bigint`: 用户手续费折扣