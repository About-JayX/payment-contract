# WithdrawBalance Event
> 用户取款事件

## Solidity
```solidity
event WithdrawBalance(address indexed user, uint indexed amount);
```

## Args
- user - `0x${string}` 用户钱包地址
- amount - `bigint` 提款金额

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 1,
  transactionIndex: 0,
  transactionHash: '0xa8d94d017767bb87d80500a59a1cada17a9b5b27019a4bc4fd773207c4a1efd3',
  blockHash: '0xb6f045d370d1a8b8050770c5c5ce493a2ccdca8097859fe7e494d3dc3b65be6a',
  blockNumber: 37n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x',
  topics: [
    '0x0875ab8e60d8ffe0781ba5e1d1adadeb6250bc1bee87d3094cc6ac4eb9f88512',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x000000000000000000000000000000000000000000000000000000000090f560'
  ]
}
```
#### Decode
```js
{
  eventName: 'WithdrawBalance',
  args: {
    user: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    amount: 9500000n
  }
}
```