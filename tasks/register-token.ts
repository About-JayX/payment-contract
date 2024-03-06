// @ts-nocheck
import { get_contract_address } from "../scripts/common";
import { task, types } from "hardhat/config";

const main = async (args: any) => {
    console.log(`\n🌐 Network: ${network.name}`);

    const { name, tokenaddress } = args;

    let addresses = get_contract_address();
    if (!addresses[name] || !addresses[name]["Payment"]) return;

    const contract = await ethers.getContractAt("IPayment", addresses[name]["Payment"]);
    const tx = await contract.registerToken(tokenaddress);
    await tx.wait();
    console.log("done!");
}

task("register-token", "")
    .addOptionalParam("name", "", "", types.string)
    .addOptionalParam("tokenaddress", "", "", types.string)
    .setAction(main);