import { HardhatUserConfig } from "hardhat/config";
import { config as dotenvConfig } from "dotenv";
import { resolve } from "path";
import "@nomicfoundation/hardhat-toolbox";
import "./tasks";

const dotenvConfigPath: string = process.env.DOTENV_CONFIG_PATH || "./.env";
dotenvConfig({ path: resolve(__dirname, dotenvConfigPath) });

const {
  DEFAULT_NETWORK,
  MNEMONIC,
  MOONBEAM_SCAN_KEY,
  ARBITRUM_SCAN_KEY,
  POLYGON_SCAN_KEY,
  ARBITRUM_TESTNET_RPC_KEY,
  POLYGON_TESTNET_RPC_KEY,
  GAS_REPORTER_ENABLE
} = process.env;

const accounts = {
  mnemonic: MNEMONIC,
  path: "m/44'/60'/0'/0",
  initialIndex: 0,
  count: 11,
  passphrase: "",
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.18",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    }
  },
  gasReporter: {
    enabled: Boolean(Number(GAS_REPORTER_ENABLE))
  },
  defaultNetwork: DEFAULT_NETWORK,
  networks: {
    moonbaseAlpha: {
      url: 'https://rpc.testnet.moonbeam.network',
      chainId: 1287,
      accounts: accounts
    },
    arbitrumTestnet: {
      url: `https://arb-goerli.g.alchemy.com/v2/${ARBITRUM_TESTNET_RPC_KEY}`,
      chainId: 421613,
      accounts: accounts
    },
    polygonMumbai: {
      url: `https://polygon-mumbai.g.alchemy.com/v2/${POLYGON_TESTNET_RPC_KEY}`,
      chainId: 80001,
      accounts: accounts
    },
    polygon: {
      url: 'https://rpc.ankr.com/polygon',
      chainId: 137,
      accounts: accounts
    },
    local: {
      url: "HTTP://127.0.0.1:8545",
      chainId: 31337,
      accounts: {
        mnemonic: "test test test test test test test test test test test junk",
        path: "m/44'/60'/0'/0",
        initialIndex: 0,
        count: 20,
        passphrase: "",
      }
    }
  },
  etherscan: {
    apiKey: {
      moonbaseAlpha: MOONBEAM_SCAN_KEY!,
      arbitrumGoerli: ARBITRUM_SCAN_KEY!,
      polygonMumbai: POLYGON_SCAN_KEY!
    }
  }
};

export default config;