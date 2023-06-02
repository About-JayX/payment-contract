# Crypto gateway smart contracts

Try running some of the following tasks:

Common
```shell
npm run build
npm run clean
npm run compile
```

 Deploy contract
```shell
# only deploy
npx hardhat deploy-mock-usdt
npx hardhat deploy-payment
npx hardhat grant-owner --address <wallet-address>

# deploy & verify contract
npx hardhat deploy-mock-usdt --verify true
npx hardhat deploy-payment --verify true
```

Test contract
```shell
# Test on the default network
npx hardhat test <path>
# Test on hardhat local network
npx hardhat test <path> --network hardhat
```