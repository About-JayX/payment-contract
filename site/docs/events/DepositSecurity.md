# DepositSecurity Event
> 用户增加订阅服务押金事件

## Solidity
```solidity
event DepositSecurity(bytes32 indexed id, uint indexed amount);
```

## Args
- id - `0x${string}` 订阅服务ID(Bytes32)
- amount - `bigint` 存款金额

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 2,
  transactionIndex: 0,
  transactionHash: '0xbbb93ce276715dfb1d2cc2e66c7ef86fff1c998746d2b01da71929980ca7acc4',
  blockHash: '0xacda11d495f805f23db89e9d5d33c26796bb721cce8c6b901a5a2791bb5004f9',
  blockNumber: 34n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x',
  topics: [
    '0x5ad0f763e19a995360039bd909b7771b2640ab59ea51803104ed82976ea71c84',
    '0x746573742d310000000000000000000000000000000000000000000000000000',
    '0x00000000000000000000000000000000000000000000000000000000000f4240'
  ]
}
```
#### Decode
```js
{
  eventName: 'DepositSecurity',
  args: {
    id: '0x746573742d310000000000000000000000000000000000000000000000000000',
    amount: 1000000n
  }
}
```