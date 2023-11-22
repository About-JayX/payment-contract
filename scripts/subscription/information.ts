import { ethers, network } from "hardhat";
import { get_contract_address } from "../common";
import { id } from ".";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt(
        "IPayment",
        addresses[network.name]["Payment"]
    );

    const sub = await payment.getSubscription(id);
    console.log(sub)
}

main();