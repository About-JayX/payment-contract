# WithdrawServiceIncome Event
> 提取手续费收入事件

## Solidity
```solidity
event WithdrawServiceIncome(uint indexed amount);
```

## Args
- amount - `bigint` 提款金额

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 1,
  transactionIndex: 0,
  transactionHash: '0x3c4cd24ab07721ec8369f5132017e1c2c76ca83aed23a24c09c10b9667c6e719',
  blockHash: '0x6c29f42a5757b0614aaaa42b5560a3eff867ed2bbf65d33462a128794db0cc18',
  blockNumber: 36n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x',
  topics: [
    '0xd75afa958bb965bc482889b3b757f1a74e954c18d4ac3aad6f359c69ec6755d9',
    '0x0000000000000000000000000000000000000000000000000000000000001388'
  ]
}
```
#### Decode
```js
{ 
  eventName: 'WithdrawServiceIncome', 
  args: { amount: 5000n } 
}
```