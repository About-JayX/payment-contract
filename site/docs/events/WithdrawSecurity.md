# WithdrawSecurity Event
> 用户从订阅服务押金中取款事件

## Solidity
```solidity
event WithdrawSecurity(bytes32 indexed id, address indexed user, address indexed to, uint amount);
```

## Args
- id - `0x{string}` 订阅服务ID(Bytes32)
- user - `0x${string}` 用户钱包地址
- _to - `0x${string}` 提款地址
- amount - `bigint` 提款金额

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 1,
  transactionIndex: 0,
  transactionHash: '0xb8afb82579ad7c25324461b36b676f8e101aafb92bb5869ee1820755c7069215',
  blockHash: '0x850faaa5b6e9aef753e7d8ce10b7ec9544c48dc4c7fda7ff5240afa312f69a74',
  blockNumber: 38n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x',
  topics: [
    '0xfb952156662e47b365675993a28151e213a1a88b170155c7ce3551530dda8eb0',
    '0x746573742d310000000000000000000000000000000000000000000000000000',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x00000000000000000000000000000000000000000000000000000000000f4240'
  ]
}
```
#### Decode
```js
{
  eventName: 'WithdrawSecurity',
  args: {
    id: '0x746573742d310000000000000000000000000000000000000000000000000000',
    user: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    to: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    amount: 1000000n
  }
}
```