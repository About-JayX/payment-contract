import { ethers, network } from "hardhat";
import { get_contract_address } from "../common"
import { id } from "./config";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);
    const usdt = await ethers.getContractAt("ERC20", addresses[network.name]["USDT"]);
    const [owner, user] = await ethers.getSigners();
    
    const predictAddress = await payment.getPredictAddress(id);

    const transfer = await usdt.connect(user).transfer(predictAddress, ethers.utils.parseUnits("10", 6));
    await transfer.wait();

    const subscribe = await payment.subscribe(
        id,
        usdt.address,
        user.address,
        owner.address
    );
    await subscribe.wait();

    console.log("done!");
}

main();