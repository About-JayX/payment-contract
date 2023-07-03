// @ts-nocheck
import { task, types } from "hardhat/config"
import { get_contract_address, save_contract_address } from "../scripts/common";

task("deploy-mock-usdt", "Deploys the mock usdt contract")
    .addOptionalParam("verify", "Set to true to verify contract", false, types.boolean)
    .addOptionalParam("save", "", true, types.boolean)
    .setAction(async (args) => {

        console.log(`\n🌐 Deploying mock usdt contract to ${network.name}`);

        console.log(`\n💻 Compiling contract...\n`);;
        await run("compile");

        const mockUSDTFactory = await ethers.getContractFactory("MockUSDT");
        const mockUSDT = await mockUSDTFactory.deploy();

        console.log(`\n🚧 Waiting transaction ${mockUSDT.deployTransaction.hash} to be confirmed...`);
        await mockUSDT.deployTransaction.wait();

        const verify = args.verify;
        if (verify) {
            try {
                console.log(`\n🔎 Verifying contract...`);
                await mockUSDT.deployTransaction.wait(4);
                await run("verify:verify", {
                    address: mockUSDT.address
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

        if (args.save) {
            let addresses = get_contract_address();
            if (!addresses[network.name]) addresses[network.name] = {};
            addresses[network.name]["USDT"] = mockUSDT.address;
            save_contract_address(addresses);
        }

        console.log(`\n📦 mock usdt contract deployed to ${mockUSDT.address} on ${network.name}`);
    })