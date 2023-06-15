# TemplateAddressChanged Event
> Temaple合约地址改变事件

## Solidity
```solidity
event TemplateAddressChanged(address addr);
```

## Args
- addr - `0x${string}` Template合约地址

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0x60979c0e7867dd04a82973f8b8002497a8ab2f0a28301d8c9412e63a6102b72b',
  blockHash: '0x0f3ed58992ad197ab20ca3067bbf6a917081af7aa41c486facc7be54d3a9b16f',
  blockNumber: 30n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x000000000000000000000000dc64a140aa3e981100a9beca4e685f962f0cf6c9',
  topics: [
    '0xef207f72688594c3a9865840fa28cd68a6abdba6ffb8b67efdfbeb095a0fbd22'
  ]
}
```
#### Decode
```js
{
  eventName: 'TemplateAddressChanged',
  args: { 
    addr: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9' 
  }
}
```