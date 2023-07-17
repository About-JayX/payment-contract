import { ethers, network } from "hardhat";
import { get_contract_address } from "../common";
import { id } from "./config";

const main = async () => {
    const addresses = get_contract_address();
    const payment = await ethers.getContractAt("IPayment", addresses[network.name]["Payment"]);
    const usdt = await ethers.getContractAt("ERC20", addresses[network.name]["USDT"]);
    const [owner, user] = await ethers.getSigners();

    const deposit = await payment.depositSecurity(
        id,
        ethers.utils.parseUnits("10", 6)
    );
    await deposit.wait();

    const quota = await payment.getWithdrawSecurityQuota(id);

    const withdraw = await payment.connect(user).withdrawSecurity(
        id, 
        user.address,
        quota
    );
    await withdraw.wait();

    console.log("done!");
}

main();