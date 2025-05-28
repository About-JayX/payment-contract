import { ethers, network } from "hardhat"

const main = async () => {
    console.log(`\n🌐 Network: ${network.name}`);
    const contract = await ethers.getContractAt("IPayment", "0x5a5374c79732ee22c95127db8acc0c69dd42c2d1");
    const tx = await contract.grantRole(
        ethers.constants.HashZero,
        // ethers.utils.id("contracts.role.0xManager"),
        "0x2D431a3ff8Fd10b8242500aDDB7A071c89d79BE1"
    );
    console.log(tx.hash);
    await tx.wait();
    console.log("done");
}

main();