# Approval Event
> 授权额度事件

## Solidity
```solidity
event Approval(address indexed owner, address indexed spender, uint256 value);
```

## Args
- owner - `0x${string}` 授权人地址
- spender - `0x${string}` 被授权地址
- value - `bigint` 授权额度

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0x7a0e7669f1fcc93f99f168bcde15ad1cb03728a640d1b344384b10874a410cad',
  blockHash: '0x703b4312940ffc2b26f31cfb1e91fd30f2d7fd4de839154efe3c2cfbbdc79c97',
  blockNumber: 42n,
  address: '0x5fbdb2315678afecb367f032d93f642f64180aa3',
  data: '0x000000000000000000000000000000000000000000000000001fffffffffffff',
  topics: [
    '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925',
    '0x000000000000000000000000f39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x0000000000000000000000009fe46736679d2d9a65f0992f2272de9f3c7fa6e0'
  ]
}
```
#### Decode
```js
{
  eventName: 'Approval',
  args: {
    owner: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    spender: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
    value: 9007199254740991n
  }
}
```