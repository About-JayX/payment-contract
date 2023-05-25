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
  MOONBEAM_API_KEY,
  POLYGON_API_KEY,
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
    polygonMumbai: {
      url: 'https://rpc.ankr.com/polygon_mumbai',
      chainId: 80001,
      accounts: accounts
    },
    polygon: {
      url: 'https://rpc.ankr.com/polygon',
      chainId: 137,
      accounts: accounts
    },
    ganache: {
      url: "HTTP://127.0.0.1:8545",
      chainId: 1337,
      accounts: {
        mnemonic: "test test test test test test test test test test test junk",
        path: "m/44'/60'/0'/0",
        initialIndex: 0,
        count: 11,
        passphrase: "",
      }
    }
  },
  etherscan: {
    apiKey: {
      moonbaseAlpha: MOONBEAM_API_KEY!,
      polygonMumbai: POLYGON_API_KEY!
    }
  }
};

export default config;