// @ts-nocheck
import { task, types } from "hardhat/config";
import { get_contract_address } from "../../scripts/common";

task("grant-manager", "")
    .addOptionalParam("name", "", "", types.string)
    .addOptionalParam("address", "", "", types.string)
    .setAction(async (args) => {
        if (args.name === "") {
            console.log(`❌ No '--name' args`);
            return;
        }
        const name = args.name;

        console.log(`\n🌐 Network: ${network.name}`);
        
        let addresses = get_contract_address();
        if (!addresses[name] || !addresses[name]["Payment"]) return;

        await grantManager(addresses[name]["Payment"], args.address);
    })

const grantManager = async (addr: string, user: string) => {
    const contract = await ethers.getContractAt("IPayment", addr);
    const tx = await contract.grantRole(ethers.utils.id("contracts.role.0xManager"), user);
    await tx.wait();
    console.log("grant done");
}