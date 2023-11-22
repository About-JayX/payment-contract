import { ethers, network } from "hardhat";
import { get_contract_address } from "../common"
import { id } from ".";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);
    const usdt = await ethers.getContractAt("MockERC20", addresses[network.name]["USDT"]);
    const [owner, user] = await ethers.getSigners();
    
    const amount = ethers.utils.parseUnits("10", 6);
    const predictAddress = await payment.getPredictAddress(id);

    const faucet = await usdt.connect(user).faucet(amount);
    await faucet.wait();
    
    const transfer = await usdt.connect(user).transfer(predictAddress, ethers.utils.parseUnits("10", 6));
    await transfer.wait();

    const subscribe = await payment.subscribe(
        id,
        usdt.address,
        user.address,
        owner.address,
        amount.div(2),
        amount.div(2)
    );
    await subscribe.wait();

    console.log("done!");
}

main();