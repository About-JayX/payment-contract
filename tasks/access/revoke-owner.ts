// @ts-nocheck
import { task, types } from "hardhat/config";
import { get_contract_address } from "../../scripts/common";

task("revoke-owner", "")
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

        await revokeOwner(addresses[name]["Payment"], args.address);
    })

const revokeOwner = async (addr: string, user: string) => {
    const contract = await ethers.getContractAt("IPayment", addr);
    const tx = await contract.revokeRole(ethers.constants.HashZero, user);
    await tx.wait();
    console.log("revoke done");
}