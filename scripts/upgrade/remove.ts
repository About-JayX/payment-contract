import { ethers, network } from "hardhat"
import { get_contract_address } from "../common";
import { FacetCutAction } from "../libraries/diamond";

const main = async () => {
    console.log(`Network: ${network.name}`);
    console.log(``);

    const name = "ganache";
    const facetNames = [
        "AccountFacet",
        "ManagerFacet",
        "OrderFacet"
    ]

    const addresses = get_contract_address();
    const diamond = addresses[name]["Payment"];

    const delCut = [];
    const loupe = await ethers.getContractAt("IDiamondLoupe", diamond);
    for (const elm of facetNames) {
        const selectors = await loupe.facetFunctionSelectors(addresses[name]["Facets"][elm]);
        delCut.push({
            facetAddress: ethers.constants.AddressZero,
            action: FacetCutAction.Remove,
            functionSelectors: selectors
        });
    }

    const diamondCut = await ethers.getContractAt("IDiamondCut", diamond);
    const remove = await diamondCut.diamondCut(delCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`remove tx: ${remove.hash}`);
    await remove.wait();

    console.log("done!");
}

main();