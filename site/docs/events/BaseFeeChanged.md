# BaseFeeChanged Event
> 手续费改变事件

## Solidity
```solidity
event BaseFeeChanged(uint fee);
```

## Args
- fee - `bigint` 改变后的手续费率

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0xf368166ea71db65fdd099e066aee961ba20d70c3a5f45a5debe46b3adc0cfeb2',
  blockHash: '0x1ca6e7ad1c527248c189889e4be4c0ec098f170c569e3cca0f259a058ded7890',
  blockNumber: 27n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x00000000000000000000000000000000000000000000000000000000000003e8',
  topics: [
    '0x6b230699621218aa58bac1bb2ed8aa4a2509ad7c1980c971cb2f8d4afe60666f'
  ]
}
```
#### Decode
```js
{ 
  eventName: 'BaseFeeChanged', 
  args: { 
    fee: 1000n 
  } 
}
```