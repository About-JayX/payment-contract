import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers";
import { IPayment, MockUSDT } from "../typechain-types";
import { ethers } from "hardhat";
import { expect } from "chai";
import { FacetCutAction, getSelectors } from "../scripts/libraries/diamond";

let usdt: MockUSDT;
let payment: IPayment;

let owner: SignerWithAddress;
let user: SignerWithAddress;
let business: SignerWithAddress;

const id = ethers.utils.formatBytes32String("123");
const value = ethers.utils.parseUnits("300", 6);

describe("Payment test", () => {

    before(async () => {
        [owner, user, business] = await ethers.getSigners();

        const usdtFactory = await ethers.getContractFactory("MockUSDT");
        usdt = await usdtFactory.deploy();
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

        payment = await ethers.getContractAt("IPayment", diamond.address);
        const setUSDT = await payment.setUSDTAddress(usdt.address);
        await setUSDT.wait();
        const setTemplate = await payment.setTemplateAddress(template.address);
        await setTemplate.wait();

        const ownerFaucet = await usdt.faucet(value);
        await ownerFaucet.wait();
        const userFaucet = await usdt.connect(user).faucet(value);
        await userFaucet.wait();

        const ownerApprove = await usdt.approve(payment.address, value);
        await ownerApprove.wait();
        const userApprove = await usdt.connect(user).approve(payment.address, value);
        await userApprove.wait();
    });

    it ("owner interact setAccountType function", async () => {
        await expect(
            payment.setAccountType(business.address, 1)
        )
            .to.emit(
                payment,
                "AccountTypeChange"
            )
            .withArgs(
                business.address,
                1
            );
        
        expect(
            await payment.getUserAccount(business.address)
        )
            .to.eql(
                [1, ethers.constants.Zero]
            );
    });

    it ("user & business subscribe service", async () => {
        const price = ethers.utils.parseUnits("100", 6);
        const predictAddress = await payment.getPredictAddress(id);

        const transfer = await usdt.connect(user).transfer(predictAddress, price);
        await transfer.wait();

        await expect(
            payment.subscribe(id, usdt.address, user.address, business.address)
        )
            .to.emit(
                payment,
                "SubscribeService"
            )
            .withArgs(
                id,
                user.address,
                business.address,
                price
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, user.address, business.address, price, price.div(2)]
            );
    });

    it ("user interact depositBalance function", async () => {
        const amount = ethers.utils.parseUnits("50", 6);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).depositBalance(amount)
        )
            .to.emit(
                payment,
                "DepositBalance"
            )
            .withArgs(
                user.address,
                amount
            );

        expect(
            await payment.getUserAccount(user.address)
        )
            .to.eql(
                [0, amount]
            );
        
        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.sub(amount));
    });

    it ("owner interact billing function (A)", async () => {
        const amount = ethers.utils.parseUnits("20", 6);

        const tx = await payment.billing(
            [id],
            [amount]
        );
        await tx.wait();

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, user.address, business.address, ethers.utils.parseUnits("100", 6), amount]
            );
        
        expect(
            await payment.getUserAccount(user.address)
        )
            .to.eql(
                [0, ethers.utils.parseUnits("30", 6)]
            );
    });

    it ("owner interact billing function (B)", async () => {
        const amount = ethers.utils.parseUnits("40", 6);

        const tx = await payment.billing(
            [id],
            [amount]
        );
        await tx.wait();

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, user.address, business.address, ethers.utils.parseUnits("90", 6), amount]
            );
        
        expect(
            await payment.getUserAccount(user.address)
        )
            .to.eql(
                [0, ethers.constants.Zero]
            );
    });

    it ("user interact depositSecurity function", async () => {
        const amount = ethers.utils.parseUnits("10", 6);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).depositSecurity(id, amount)
        )
            .to.emit(
                payment,
                "DepositSecurity"
            )
            .withArgs(
                id,
                amount
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, user.address, business.address, ethers.utils.parseUnits("100", 6), ethers.utils.parseUnits("40", 6)]
            );

        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.sub(amount));
    })

    it ("user interact withdrawSecruity function", async () => {
        const quota = await payment.getWithdrawSecurityQuota(id);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).withdrawSecurity(id, quota)
        )
            .to.emit(
                payment,
                "WithdrawSecurity"
            )
            .withArgs(
                id,
                user.address,
                quota
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, user.address, business.address, ethers.utils.parseUnits("80", 6), ethers.utils.parseUnits("40", 6)]
            );

        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.add(quota));
    });

    it ("business interact terminateByBusiness", async () => {
        const amount = ethers.utils.parseUnits("40", 6);

        await expect(
            payment.connect(business).terminateByBusiness(id, amount)
        )
            .to.emit(
                payment,
                "TerminateService"
            )
            .withArgs(
                id,
                business.address,
                user.address,
                business.address,
                amount
            );

        expect(
            await payment.getUserAccount(user.address)
        )
            .to.eql(
                [0, ethers.utils.parseUnits("40", 6)]
            );
        
        expect(
            await payment.getUserAccount(business.address)
        )
            .to.eql(
                [1, ethers.utils.parseUnits("100", 6)]
            );
        
        expect(
            await payment.getService(id)
        )
            .to.eql(
                [true, user.address, business.address, ethers.constants.Zero, ethers.utils.parseUnits("40", 6)]
            );
    });

    it ("user interact withdrawBalance function", async () => {
        const [, amount] = await payment.getUserAccount(user.address);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).withdrawBalance(amount)
        )
            .to.emit(
                payment,
                "WithdrawBalance"
            )
            .withArgs(
                user.address,
                amount
            );

        expect(
            await payment.getUserAccount(user.address)
        )
            .to.eql(
                [0, ethers.constants.Zero]
            );
        
        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.add(amount));
    });

    describe("Owner terminate test", () => {

        const key = ethers.utils.formatBytes32String("abc");
        const deposit = ethers.utils.parseUnits("100", 6);

        before(async () => {
            const predictAddress = await payment.getPredictAddress(key);
    
            const transfer = await usdt.transfer(predictAddress, deposit);
            await transfer.wait();
    
            const execute = await payment.subscribe(key, usdt.address, owner.address, business.address);
            await execute.wait();
        });

        it ("owner interact terminateByOwner function", async () => {
            await expect(
                payment.terminateByOwner(key, deposit)
            )
                .to.emit(
                    payment,
                    "TerminateService"
                )
                .withArgs(
                    key,
                    owner.address,
                    owner.address,
                    business.address,
                    deposit
                );
    
            expect(
                await payment.getUserAccount(owner.address)
            )
                .to.eql(
                    [0, ethers.constants.Zero]
                );
            
            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, ethers.utils.parseUnits("200", 6)]
                );
            
            expect(
                await payment.getService(key)
            )
                .to.eql(
                    [true, owner.address, business.address, ethers.constants.Zero, deposit.div(2)]
                );
        });

    });

    describe("one-time-payment test", () => {

        const key = ethers.utils.formatBytes32String("888");
        const amount = ethers.utils.parseUnits("1", 6);

        before(async () => {
            const predictAddress = await payment.getPredictAddress(key);

            const transfer = await usdt.transfer(predictAddress, amount);
            await transfer.wait();
        });

        it ("owner interact settle function", async () => {
            const [,balance] = await payment.getUserAccount(business.address);
            
            await expect(
                payment.settle(key, usdt.address, business.address)
            )
                .to.emit(
                    payment,
                    "ReceivePayment"
                )
                .withArgs(
                    key,
                    business.address,
                    usdt.address,
                    amount
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, balance.add(amount)]
                );
        });

    });

});