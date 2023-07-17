// @ts-nocheck
import { feeRatioConvert, get_contract_address } from "../scripts/common";
import { task, types } from "hardhat/config";

const main = async (args: any) => {
    console.log(`\n🌐 Network: ${network.name}`);

    let addresses = get_contract_address();
    if (!addresses[network.name] || !addresses[network.name]["Payment"]) return;

    const contract = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);
    const tx = await contract.setBaseFee(feeRatioConvert(args.ratio));
    await tx.wait();
    console.log("done!");
}

task("set-base-fee", "")
    .addOptionalParam("ratio", "", 0.5, types.float)
    .setAction(main);