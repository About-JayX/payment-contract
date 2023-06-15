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

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 1,
  transactionIndex: 0,
  transactionHash: '0x05719bb202fd6977fb81b43b8cffba524fdfef4a8f7fc62643d0854df1146e3e',
  blockHash: '0xb826d6ef15612efb794edd2c457232a657d0b8908a1647aa7ae49ddf29a666e3',
  blockNumber: 41n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x0000000000000000000000005fbdb2315678afecb367f032d93f642f64180aa300000000000000000000000000000000000000000000000000000000000f42400000000000000000000000000000000000000000000000000000000000002710',
  topics: [
    '0x68778ec677882a2cf5859bdb350f7cc6e344323ab0cd2f507006bf71067d7745',
    '0x746573742d320000000000000000000000000000000000000000000000000000',
    '0x00000000000000000000000070997970c51812dc3a010c7d01b50e0d17dc79c8'
  ]
}
```
#### Decode
```js
{
  eventName: 'OneTimePayment',
  args: {
    id: '0x746573742d320000000000000000000000000000000000000000000000000000',
    receiver: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    token: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    amount: 1000000n,
    fee: 10000n
  }
}
```