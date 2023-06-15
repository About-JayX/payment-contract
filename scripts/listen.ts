import { createPublicClient, createWalletClient, decodeEventLog, getAddress, http } from 'viem';
import { privateKeyToAccount } from "viem/accounts";
import { hardhat } from 'viem/chains';
import { get_contract_address } from './common';
import { paymentAbi } from './../.abi/Payment';
import { usdtAbi } from './../.abi/USDT';

export const publicClient = createPublicClient({
	chain: hardhat,
	transport: http(),
});

export const account = privateKeyToAccount('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');

export const walletClient = createWalletClient({
	account,
	chain: hardhat,
	transport: http()
});

const addresses = get_contract_address();

const contractMap = {
    payment: {
        address: addresses["Payment"],
        abi: paymentAbi
    },
    usdt: {
        address: addresses["USDT"],
        abi: usdtAbi
    }
}

const main = async () => {
    const unwatch = publicClient.watchEvent({
        address: [
            getAddress(contractMap.payment.address),
            getAddress(contractMap.usdt.address)
        ],
        onLogs: (logs) => {
            for (const log of logs) {
                console.log("======================");
                console.log(log);

                const { address, data, topics } = log;
                const abi: any = Object.values(contractMap).find(elm => elm.address.toLowerCase() === address.toLowerCase())!.abi;
                const decode = decodeEventLog({
                    abi: abi,
                    data: data,
                    topics: topics
                });

                console.log("\n");
                console.log(decode);
            }
        }
    });
    console.log("register")
}

main();