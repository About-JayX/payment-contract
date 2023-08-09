// @ts-nocheck
import { task, types } from "hardhat/config"
import { get_contract_address, save_contract_address } from "../scripts/common";

task("deploy-erc20", "Deploys the mock usdt contract")
    .addOptionalParam("name", "", "Tether USDT", types.string)
    .addOptionalParam("symbol", "", "USDT", types.stirng)
    .addOptionalParam("verify", "Set to true to verify contract", false, types.boolean)
    .addOptionalParam("save", "", true, types.boolean)
    .setAction(async (args) => {

        console.log(`\n🌐 Deploying mock usdt contract to ${network.name}`);

        console.log(`\n💻 Compiling contract...\n`);;
        await run("compile");

        const erc20Factory = await ethers.getContractFactory("MockERC20");
        const erc20 = await erc20Factory.deploy(args.name, args.symbol);

        console.log(`\n🚧 Waiting transaction ${erc20.deployTransaction.hash} to be confirmed...`);
        await erc20.deployTransaction.wait();

        if (args.save) {
            let addresses = get_contract_address();
            if (!addresses[network.name]) addresses[network.name] = {};
            addresses[network.name][args.symbol] = erc20.address.toLowerCase();
            save_contract_address(addresses);
        }

        console.log(`\n📦 mock usdt contract deployed to ${erc20.address} on ${network.name}`);

        const verify = args.verify;
        if (verify) {
            try {
                console.log(`\n🔎 Verifying contract...`);
                await erc20.deployTransaction.wait(4);
                await run("verify:verify", {
                    address: erc20.address,
                    constructorArguments: [
                        args.name,
                        args.symbol
                    ]
                });

                console.log(`✔️ Contract verified`);
            } catch (e: any) {
                if (!e.message.includes("Already Verified")) {
                    console.log("✔️ Error verifying contract.  Try delete the ./build folder and try again.");
                    console.log(e);
                } else {
                    console.log("❌ Contract already verified");
                }
            }
        }
    })