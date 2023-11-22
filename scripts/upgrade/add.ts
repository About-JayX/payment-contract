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

    const diamond = "0x2173a446a1940462b1d2f218d95af4942e7303e6";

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