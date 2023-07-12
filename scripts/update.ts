import { ethers, network } from "hardhat";
import { FacetCutAction, getSelectors } from "./libraries/diamond";
import { get_contract_address } from "./common";

const main = async () => {
    console.log(`Network: ${network.name}`);
    console.log(' ');

    const facetNames = [
        'AccountFacet',
        'ManagerFacet',
        'OrderFacet'
    ];

    const addCut = [];
    for (const FacetName of facetNames) {
        const Facet = await ethers.getContractFactory(FacetName);
        const facet = await Facet.deploy();
        await facet.deployed()
        console.log(`${FacetName} deployed: ${facet.address}`);
        addCut.push({
            facetAddress: facet.address,
            action: FacetCutAction.Add,
            functionSelectors: getSelectors(facet)
        });
    }


    const addresses = get_contract_address();
    const diamond = addresses[network.name]["Payment"];

    const delCut = [];
    const loupe = await ethers.getContractAt("IDiamondLoupe", diamond);
    for (const elm of facetNames) {
        delCut.push({
            facetAddress: ethers.constants.AddressZero,
            action: FacetCutAction.Remove,
            functionSelectors: await loupe.facetFunctionSelectors(addresses[network.name]["Facets"][elm])
        });
    }

    console.log('');
    const diamondCut = await ethers.getContractAt('IDiamondCut', diamond);
    const remove = await diamondCut.diamondCut(delCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`Diamond remove cut tx: ${remove.hash}`);
    await remove.wait();

    const add = await diamondCut.diamondCut(addCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`Diamond add cut tx: ${add.hash}`);
    await add.wait();

    console.log('Completed diamond cut');;
}

main();