// @ts-nocheck
import { task, types } from "hardhat/config";
import { get_contract_address } from "../scripts/common";

task("claim-erc20", "")
    .addOptionalParam("account", "", 0, types.int)
    .addOptionalParam("token", "", "", types.string)
    .addOptionalParam("amount", "", 10000_000_000, types.int)
    .addOptionalParam("decimals", "", 6, types.int)
    .setAction(async (args) => {
        const { account, token, amount, decimals } = args;

        const accounts = await ethers.getSigners();
        const addresses = get_contract_address();
        if (!addresses[token] || !addresses[token][network.name]) {
            console.log(`❗️ No found ${token} address`);
            return;
        }

        const erc20Token = await ethers.getContractAt("MockERC20", addresses[token][network.name]);
        const faucet = await erc20Token
            .connect(accounts[account])
            .faucet(ethers.BigNumber.from(amount).mul(ethers.BigNumber.from(10).pow(decimals)));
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