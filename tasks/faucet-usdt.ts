// @ts-nocheck
import { task, types } from "hardhat/config";
import { get_contract_address } from "../scripts/common";

task("claim-usdt", "")
    .addOptionalParam("account", "", 0, types.int)
    .addOptionalParam("amount", "", 10000_000_000, types.int)
    .setAction(async (args) => {
        
        const accounts = await ethers.getSigners();
        const addresses = get_contract_address();
        if (!addresses[network.name] || !addresses[network.name]["USDT"]) {
            console.log("❗️ No found USDT address");
            return;
        }

        const usdt = await ethers.getContractAt("MockERC20", addresses[network.name]["USDT"]);
        const faucet = await usdt
            .connect(accounts[args.account])
            .faucet(ethers.BigNumber.from(args.amount));
        console.log(`🚧 Faucet tx: ${faucet.hash}`);
        await faucet.wait();

        // const approve = await usdt
        //     .connect(accounts[args.account])
        //     .approve(
        //         addresses[network.name]["Payment"],
        //         BigInt(Number.MAX_SAFE_INTEGER)
        //     );
        // console.log(`🚧 Approve tx: ${approve.hash}`);
        // await approve.wait();
    
        console.log('✔️  Claimed');
    });