import { ethers, network } from "hardhat";
import { get_contract_address } from "../common";
import { id } from "./config";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);

    const tx = await payment.terminateByBusiness(id, ethers.utils.parseUnits("5", 6));
    await tx.wait();

    console.log("done!");
}

main();