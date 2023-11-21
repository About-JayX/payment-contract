import { ethers, network } from "hardhat"
import { get_contract_address, save_contract_address } from "../common";
import { FacetCutAction, getSelectors } from "../libraries/diamond";

const main = async () => {
    console.log(`Network: ${network.name}`)
    console.log(``);

    const name = "ganache";
    const facetNames = [
        "AccountFacet",
        "ManagerFacet",
        "OrderFacet"
    ];

    const addresses = get_contract_address();
    const diamond = addresses[name]["Payment"];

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
        addresses[name]["Facets"][f] = facet.address.toLowerCase();
    }

    const diamondCut = await ethers.getContractAt("IDiamondCut", diamond);
    const add = await diamondCut.diamondCut(addCut, ethers.constants.AddressZero, ethers.constants.HashZero);
    console.log(`add tx: ${add.hash}`);
    await add.wait();

    save_contract_address(addresses);

    console.log(``);
}

main();