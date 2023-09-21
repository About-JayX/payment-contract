// @ts-nocheck
import { task, types } from "hardhat/config";
import { FacetCutAction, getSelectors } from "../scripts/libraries/diamond";
import { get_contract_address, save_contract_address } from "../scripts/common";

const main = async (args: any) => {
    if (args.name === "") {
        console.log(`❌ No '--name' args`);
        return;
    }

    const name = args.name;

    console.log(`\n🌐 Deploying payment contract to ${network.name}`);

    console.log(`\n💻 Compiling contract...\n`);
    // @ts-ignore
    await run("compile");

    const start = new Date().getTime();

    const [owner] = await ethers.getSigners();
    const contractAddresses = get_contract_address();
    const faucetAddresses: {[key: string]: string} = {};

    const DiamondCutFacet = await ethers.getContractFactory('DiamondCutFacet');
    const diamondCutFacet = await DiamondCutFacet.deploy();
    console.log(`\n🚧 Waiting transaction ${diamondCutFacet.deployTransaction.hash} to be confirmed...`);
    await diamondCutFacet.deployed();
    console.log('📦 DiamondCutFacet deployed:', diamondCutFacet.address);
    faucetAddresses["DiamondCutFacet"] = diamondCutFacet.address;

    const Diamond = await ethers.getContractFactory('Payment');
    const diamond = await Diamond.deploy(owner.address, diamondCutFacet.address);
    console.log(`\n🚧 Waiting transaction ${diamond.deployTransaction.hash} to be confirmed...`);
    await diamond.deployed();
    console.log('📦 Diamond deployed:', diamond.address);

    const DiamondInit = await ethers.getContractFactory('DiamondInit');
    const diamondInit = await DiamondInit.deploy();
    console.log(`\n🚧 Waiting transaction ${diamondInit.deployTransaction.hash} to be confirmed...`);
    await diamondInit.deployed();
    console.log('📦 DiamondInit deployed:', diamondInit.address);

    const templateFactory = await ethers.getContractFactory("Template");
    const template = await templateFactory.deploy();
    console.log(`\n🚧 Waiting transaction ${template.deployTransaction.hash} to be confirmed...`);
    await template.deployed();
    console.log('📦 Template deployed:', template.address);

    console.log(`\n🔔 Deploying facets`);
    const facets = [
        'DiamondLoupeFacet',
        'RolesFacet',
        'AccountFacet',
        'ManagerFacet',
        'OrderFacet'
    ]
    const cut = [];
    for (const f of facets) {
        const factory = await ethers.getContractFactory(f);
        const facet = await factory.deploy();
        await facet.deployed();
        console.log(`📦 ${f} deployed: ${facet.address}`);
        faucetAddresses[f] = facet.address.toLowerCase();
        cut.push({
            facetAddress: facet.address,
            action: FacetCutAction.Add,
            functionSelectors: getSelectors(facet)
        });
    }

    console.log(`\n🔔 Diamond cut`);
    const diamondCut = await ethers.getContractAt("IDiamondCut", diamond.address);
    const funcCall = diamondInit.interface.encodeFunctionData("init");
    const tx = await diamondCut.diamondCut(
        cut,
        diamondInit.address,
        funcCall
    );
    const receipt = await tx.wait();
    if (!receipt.status) {
        throw Error(`\nDiamond upgrade failed: ${tx.hash}`);
    }

    if (args.save) {
        if (!contractAddresses[name]) contractAddresses[name] = {}
        contractAddresses[name]["Payment"] = diamond.address.toLowerCase();
        contractAddresses[name]["Template"] = template.address.toLowerCase();
        contractAddresses[name]["Facets"] = faucetAddresses;
        save_contract_address(contractAddresses);
    }

    const payment = await ethers.getContractAt("IPayment", diamond.address);

    console.log(`🔔 registerToken`);
    const registerToken = await payment.registerToken(contractAddresses["usdt"][network.name]);
    await registerToken.wait();

    console.log(`🔔 setTemplateAddress`);
    const setTemplate = await payment.setTemplateAddress(template.address);
    await setTemplate.wait();

    const end = new Date().getTime();

    if (args.verify) {
        try {
            console.log(`\n🔎 Verifying contract...`);
            
            await run("verify:verify", {
                address: diamondCutFacet.address
            });

            await run("verify:verify", {
                address: diamond.address,
                constructorArguments: [
                    owner.address,
                    diamondCutFacet.address
                ]
            });

            await run("verify:verify", {
                address: diamondInit.address
            });

            // await run("verify:verify", {
            //     address: template.address
            // });

            for (const f of cut) {
                await run("verify:verify", {
                    address: f.facetAddress
                });
            }

            console.log(`✔️ Contract verified`);
        } catch (e: any) {
            if (!e.message.includes("Already Verified")) {
                console.log("✔️ Error verifying contract.  Try delete the ./build folder and try again.");
                console.log(e);
            } else {
                console.log("❌ Contract already verified");
            }
        }
    }

    console.log(`\nDone! - ${(end - start) / 1000} s`);
}

task("deploy-payment", "")
    .addOptionalParam("verify", "Set to true to verify contract", false, types.boolean)
    .addOptionalParam("save", "", true, types.boolean)
    .addOptionalParam("name", "", "", types.string)
    .setAction(main);

