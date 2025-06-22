import { ethers } from "hardhat"

const main = async () => {
    const ownerFacet = await ethers.getContractAt(
        "AdminFacet",  // facet name
        "0x51ec5f92663962050fd97b5518f1f31b46e0a0cf" // payment contract address
    );
    const tx = await ownerFacet.withdrawAsset(
        "0x55d398326f99059ff775485246999027b3197955", // token address
        "0xe6ca8ab8318ad9b2ff31fe629b09e59f38fdc8d7", // target address
        "0x2B797e0c518e34c08D59CCE1CA4Fddcd21DE02d6" // to address
    );
    console.log(`tx: ${tx.hash}`);
    await tx.wait();
    console.log(`done`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});