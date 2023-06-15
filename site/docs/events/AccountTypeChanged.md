# AccountTypeChanged Event
> 用户账户类型改变事件

## Solidity
```solidity
event AccountTypeChanged(address indexed user, uint indexed accountType);
```

## Args
- user - `0x${string}` 用户钱包地址
- accountType - [AccountType](/docs/structs/AccountType) 账户类型

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0x5cafb805951ab87f78a9d38dafed102590e7a7f6ec22c7d531b6b3b6bbed791d',
  blockHash: '0x2acaeef4eb1941aeb06653dda8e9d7e03a2c299cd416ab51ebbe7a6f7d77f906',
  blockNumber: 31n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x',
  topics: [
    '0xd75dba267ce00740c189560693563baf4e7b2b6dab159fe57ee9087cfff57a5d',
    '0x00000000000000000000000070997970c51812dc3a010c7d01b50e0d17dc79c8',
    '0x0000000000000000000000000000000000000000000000000000000000000001'
  ]
}
```
#### Decode
```js
{
  eventName: 'AccountTypeChanged',
  args: {
    user: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    accountType: 1n
  }
}
```