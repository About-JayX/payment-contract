// @ts-nocheck
import { task, types } from "hardhat/config";
import { get_contract_address } from "../../scripts/common";
import { FacetCutAction } from "../../scripts/libraries/diamond";

task("upgrade-facet", "")
    .addOptionalParam("name", "", "", types.string)
    .addOptionalParam("facet", "", "", types.string)
    .setAction(async (args) => {
        if (args.name === "") {
            console.log(`❌ No '--name' args`);
            return;
        }
        if (args.facet === "") {
            console.log(`❌ No '--name' args`);
            return;
        }

        const { name, facet } = args;

        console.log(`\n🌐 Network: ${network.name}`);

        let addresses = get_contract_address();
        if (!addresses[name] || !addresses[name]["Payment"]) return;

        const paymentAddr = addresses[name]["Payment"];
        const facetAddr = addresses[name]["Facets"][facet];

        const facetFactory = await ethers.getContractFactory(`${facet}`);
        const newFacet = await facetFactory.deploy();
        console.log(`\n🚧 Waiting transaction ${newFacet.deployTransaction.hash} to be confirmed...`);
        await newFacet.deployed();
        console.log(`📦 ${facet} deployed:`, newFacet.address);

        const loupe = await ethers.getContractAt("DiamondLoupeFacet", paymentAddr);
        const funcSelectors = await loupe.facetFunctionSelectors(facetAddr);

        const data = [
            {
                facetAddress: newFacet.address,
                action: FacetCutAction.Replace,
                functionSelectors: funcSelectors
            }
        ];

        const cut = await ethers.getContractAt("IDiamondCut", paymentAddr);
        const tx = await cut.diamondCut(
            data,
            ethers.constants.AddressZero,
            ethers.constants.HashZero
        );
        console.log(`cut tx: ${tx.hash}`);
        await tx.wait();
        console.log("done!");
    })