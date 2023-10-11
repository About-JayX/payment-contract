import { ethers } from "hardhat";
import { FacetCutAction, getSelectors } from "../scripts/libraries/diamond";

export const deployFixture = async () => {
    const [owner, manager, user, business] = await ethers.getSigners();

    const usdtFactory = await ethers.getContractFactory("MockERC20");
    const usdt = await usdtFactory.deploy("Tether USDT", "USDT", 6);
    await usdt.deployed();

    const diamondCutFacet = await ethers.getContractFactory('DiamondCutFacet');
    const diamondCut = await diamondCutFacet.deploy();
    await diamondCut.deployed();

    const diamondFactory = await ethers.getContractFactory("Payment");
    const diamond = await diamondFactory.deploy(owner.address, diamondCut.address);
    await diamond.deployed();

    const diamondInitFactory = await ethers.getContractFactory("DiamondInit");
    const diamondInit = await diamondInitFactory.deploy();
    await diamondInit.deployed();

    const templateFactory = await ethers.getContractFactory("Template");
    const template = await templateFactory.deploy();
    await template.deployed();

    const facets = [
        'DiamondLoupeFacet',
        'RolesFacet',
        'AccountFacet',
        'ManagerFacet',
        'OrderFacet'
    ];
    const cut = [];
    for (const f of facets) {
        const factory = await ethers.getContractFactory(f);
        const facet = await factory.deploy();
        await facet.deployed();

        cut.push({
            facetAddress: facet.address,
            action: FacetCutAction.Add,
            functionSelectors: getSelectors(facet) 
        })
    }

    const dc = await ethers.getContractAt("IDiamondCut", diamond.address);
    const funcCall = diamondInit.interface.encodeFunctionData("init");
    const tx = await dc.diamondCut(cut, diamondInit.address, funcCall);
    await tx.wait();

    const role = await ethers.getContractAt("RolesFacet", diamond.address);
    const grant = await role.grantRole(ethers.utils.id("contracts.role.0xManager"), manager.address);
    await grant.wait();

    const payment = await ethers.getContractAt("IPayment", diamond.address);
    const registerToken = await payment.registerToken(usdt.address);
    await registerToken.wait();
    const setTemplate = await payment.setTemplateAddress(template.address);
    await setTemplate.wait();

    return { usdt, payment, owner, manager, user, business }
}