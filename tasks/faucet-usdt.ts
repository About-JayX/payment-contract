// @ts-nocheck

import { task, types } from "hardhat/config";
import { get_contract_address } from "../scripts/common";

task("claim-usdt", "")
    .addOptionalParam("account", "", 0, types.int)
    .addOptionalParam("amount", "", 1000_000_000, types.int)
    .setAction(async (args) => {
        
        const accounts = await ethers.getSigners();
        const addresses = get_contract_address();

        const usdt = await ethers.getContractAt("MockUSDT", addresses["USDT"]);
        const tx = await usdt
            .connect(accounts[args.account])
            .faucet(ethers.BigNumber.from(args.amount));
        console.log(`🚧 Tx: ${tx.hash}`);
        await tx.wait();
    
        console.log('✔️  Claimed');
    });