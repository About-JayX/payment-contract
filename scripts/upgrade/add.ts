import { ethers, network } from "hardhat"
import { FacetCutAction, getSelectors } from "../libraries/diamond";

const main = async () => {
    console.log(`Network: ${network.name}`)
    console.log(``);
    
    const facetNames = [
        "AccountFacet",
        "ManagerFacet",
        "OrderFacet"
    ];

    const diamond = "0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0";

    const addCut = [];
    for (const f of facetNames) {
        const Facet = await ethers.getContractFactory(f);
        const facet = await Facet.deploy();
        await facet.deployed();
        console.log(`\n📦 ${f} deployed:`, facet.address);
        addCut.push({
            facetAddress: facet.address,
            action: FacetCutAction.Add,
            functionSelectors: getSelectors(facet)
        });
    }

    const diamondCut = await ethers.getContractAt("IDiamondCut", diamond);
    const add = await diamondCut.diamondCut(addCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`add tx: ${add.hash}`);
    await add.wait();

    console.log(``);
}

main();