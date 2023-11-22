import { ethers, network } from "hardhat";
import { get_contract_address } from "../common";
import { id } from ".";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);

    const deposit = ethers.utils.parseUnits("5", 6);
    const amount = ethers.utils.parseUnits("5", 6);

    const tx = await payment.terminate(id, deposit, amount);
    await tx.wait();

    console.log("done!");
}

main();