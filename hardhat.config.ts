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
    ETH_SCAN_KEY,
    BSC_SCAN_KEY,
    ARBITRUM_SCAN_KEY,
    POLYGON_SCAN_KEY,
    ETH_RPC_KEY,
    BSC_RPC_KEY,
    POLYGON_RPC_KEY,
    ETH_TESTNET_RPC_KEY,
    BSC_TESTNET_RPC_KEY,
    ARBITRUM_TESTNET_RPC_KEY,
    POLYGON_TESTNET_RPC_KEY,
    POLYGON_AMOY_RPC_KEY,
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
        eth: {
            url: `https://eth-mainnet.g.alchemy.com/v2/${ETH_RPC_KEY}`,
            chainId: 1,
            accounts: accounts,
            // gas: 3000000,
            // gasPrice: 8000000000,
        },
        bsc: {
            url: `https://bscrpc.com`,
            chainId: 56,
            accounts: accounts,
            // gas: 30000000,
            // gasPrice: 4000000000,
        },
        polygon: {
            url: `https://polygon-mainnet.g.alchemy.com/v2/${POLYGON_RPC_KEY}`,
            chainId: 137,
            accounts: accounts,
        },
        ethTestnet: {
            url: `https://eth-sepolia.g.alchemy.com/v2/${ETH_TESTNET_RPC_KEY}`,
            chainId: 11155111,
            accounts: accounts
        },
        bscTestnet: {
            url: `https://cold-sleek-aura.bsc-testnet.quiknode.pro/${BSC_TESTNET_RPC_KEY}/`,
            chainId: 97,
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
        polygonAmoy: {
            url: `https://polygon-amoy.g.alchemy.com/v2/${POLYGON_AMOY_RPC_KEY}`,
            chainId: 80002,
            accounts: accounts,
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
            mainnet: ETH_SCAN_KEY!,
            bsc: BSC_SCAN_KEY!,
            sepolia: ETH_SCAN_KEY!,
            polygon: POLYGON_SCAN_KEY!,
            bscTestnet: BSC_SCAN_KEY!,
            arbitrumGoerli: ARBITRUM_SCAN_KEY!,
            polygonMumbai: POLYGON_SCAN_KEY!
        }
    }
};

export default config;