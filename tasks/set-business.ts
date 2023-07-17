// @ts-nocheck
import { get_contract_address } from "../scripts/common";
import { task, types } from "hardhat/config";

const main = async (args: any) => {
    if (args.wallet == "") return;

    console.log(`\n🌐 Network: ${network.name}`);

    let addresses = get_contract_address();
    if (!addresses[network.name] || !addresses[network.name]["Payment"]) return;

    const contract = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);
    const tx = await contract.setAccountType(args.wallet, 1);
    await tx.wait();
    console.log("done!");
}

task("set-business", "")
    .addOptionalParam("wallet", "", "", types.string)
    .setAction(main);