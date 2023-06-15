# CurrencyAddressChanged Event
> 货币合约地址改变事件

## Solidity
```solidity
event CurrencyAddressChanged(address addr);
```

## Args
- addr - `0x${string}` 货币合约地址

## Log result

#### Undecode
```js
{
  removed: false,
  logIndex: 0,
  transactionIndex: 0,
  transactionHash: '0xf902fbeb00f8520bcc574809f82de69d677913bf978255215b8b1279eb5075a8',
  blockHash: '0x87e85ce1c441674afa9a1417da3babb1e33167c18c7731b06a0eebfa340292d9',
  blockNumber: 29n,
  address: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
  data: '0x0000000000000000000000005fbdb2315678afecb367f032d93f642f64180aa3',
  topics: [
    '0x3c73beaea80d7776f7a555a1a4d7dc53668f39d600630865bdabaaeaed530424'
  ]
}
```
#### Decode
```js
{
  eventName: 'CurrencyAddressChanged',
  args: { 
    addr: '0x5FbDB2315678afecb367f032d93F642f64180aa3' 
  }
}
```