import { ethers } from "hardhat";
import { stringToHex } from "viem";

const main = async () => {
    const address = "0xDe16dd108fACA6dd9387FE3582F12889B4C54C04";
    const payment = await ethers.getContractAt("AccountFacet", address);

    const id = stringToHex("80d48df06f5949aca17bfae8f8331d62");
    const amount = ethers.utils.parseUnits("2", 18);

    const tx = await payment.increaseSubBalance(id, amount);
    console.log(`tx: ${tx.hash}`);
    await tx.wait();
    console.log(`done!`);
}

main();