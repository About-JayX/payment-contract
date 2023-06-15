# FeeDiscountChanged Event
> 用户手续费折扣改变事件

## Solidity
```solidity
event FeeDiscountChanged(address user, uint discount);
```

## Args
- user - `0x${string}` 用户钱包地址
- discount - `bigint` 改变后的手续费折扣率

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0xd010e2f123f7c7cf6a8c84ae6554b917ead666a635cfc9ec213d15749b0fdbdc',
  blockHash: '0x5940e73d396045415ba8d829c229fd34e13e7a6ba39b083023a6e8009d4edff9',
  blockNumber: 28n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb922660000000000000000000000000000000000000000000000000000000000000058',
  topics: [
    '0xea4978c1c6ea8bbe0ccddab7091d69794c0cc338ba3cd86cf97560503dc7cf28'
  ]
}
```
#### Decode
```js
{
  eventName: 'FeeDiscountChanged',
  args: { 
    user: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', 
    discount: 88n 
  }
}
```