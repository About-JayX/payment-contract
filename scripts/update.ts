import { ethers, network } from "hardhat";
import { FacetCutAction, getSelectors } from "./libraries/diamond";
import { get_contract_address, save_contract_address } from "./common";

const main = async () => {
    console.log(`Network: ${network.name}`);
    console.log(' ');

    const name = "polygon_test";

    const facetNames = [
        'ManagerFacet',
        'OrderFacet'
    ];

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
        addresses[name]["Facets"][FacetName] = facet.address.toLowerCase();
    }

    console.log('');
    const diamondCut = await ethers.getContractAt('IDiamondCut', diamond);
    const remove = await diamondCut.diamondCut(delCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`Diamond remove cut tx: ${remove.hash}`);
    await remove.wait();

    const add = await diamondCut.diamondCut(addCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`Diamond add cut tx: ${add.hash}`);
    await add.wait();

    save_contract_address(addresses);

    console.log('Completed diamond cut');
}

main();