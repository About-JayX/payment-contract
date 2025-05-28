import { ethers, network } from "hardhat"

const main = async () => {
    console.log(`\n🌐 Network: ${network.name}`);
    const contract = await ethers.getContractAt("IPayment", "0x5a5374c79732ee22c95127db8acc0c69dd42c2d1");
    const tx = await contract.revokeRole(
        ethers.constants.HashZero,
        // ethers.utils.id("contracts.role.0xManager"),
        "0x3869E25C9F93a9d48D769e000A2bC603f4991a98"
    );
    console.log(tx.hash);
    await tx.wait();
    console.log("done");
    }

main();