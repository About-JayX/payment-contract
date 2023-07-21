import { ethers, network } from "hardhat";
import { get_contract_address } from "./common";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);
    const usdt = await ethers.getContractAt("ERC20", addresses[network.name]["USDT"]);
    const [owner, user] = await ethers.getSigners();

    const id = ethers.utils.formatBytes32String("JUSTWEI888888888888888888888888");
    const predictAddress = await payment.getPredictAddress(id);
    
    const transfer = await usdt.connect(user).transfer(predictAddress, ethers.utils.parseUnits("10", 6));
    await transfer.wait();

    const tx = await payment.settle(
        id,
        usdt.address,
        user.address,
        owner.address
    );
    await tx.wait();

    console.log("done!");
}

main();