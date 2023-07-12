import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers";
import { IPayment, MockERC20 } from "../typechain-types";
import { ethers } from "hardhat";
import { expect } from "chai";
import { deployFixture } from "./common";

let usdt: MockERC20;
let payment: IPayment;

let owner: SignerWithAddress;
let user: SignerWithAddress;
let business: SignerWithAddress;

const id = ethers.utils.formatBytes32String("test");
const value = ethers.utils.parseUnits("300", 6);

describe("Payment test", () => {

    before(async () => {
        const result = await deployFixture();
        usdt = result["usdt"];
        payment = result["payment"];
        owner = result["owner"];
        user = result["user"];
        business = result["business"];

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
                "AccountTypeChanged"
            )
            .withArgs(
                business.address,
                1
            );
        
        expect(
            await payment.getAccountType(business.address)
        )
            .to.eql(1);
    });

    it ("user & business subscribe service", async () => {
        const security = ethers.utils.parseUnits("100", 6);
        const predictAddress = await payment.getPredictAddress(id);

        const transfer = await usdt.connect(user).transfer(predictAddress, security);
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
                usdt.address,
                security
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, security, security.div(2)]
            );
    });

    it ("user interact depositBalance function", async () => {
        const amount = ethers.utils.parseUnits("50", 6);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).depositBalance(usdt.address, amount)
        )
            .to.emit(
                payment,
                "DepositBalance"
            )
            .withArgs(
                user.address,
                usdt.address,
                amount
            );

        expect(
            await payment.getUserAccount(user.address, [usdt.address])
        )
            .to.eql(
                [0, ethers.constants.Zero, [amount]]
            );
        
        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.sub(amount));
    });

    it ("owner interact billing function (A)", async () => {
        const amount = ethers.utils.parseUnits("20", 6);

        await expect(
            payment.billing(
                [id],
                [amount]
            )
        )
            .to.emit(
                payment,
                "SubscriptionBilling"
            )
            .withArgs(
                [id],
                [amount],
                [ethers.constants.Zero]
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("100", 6), amount]
            );

        expect(
            await payment.getUserAccount(user.address, [usdt.address])
        )
            .to.eql(
                [0, ethers.constants.Zero, [ethers.utils.parseUnits("30", 6)]]
            );

        expect(
            await payment.getUserAccount(business.address, [usdt.address])
        )
            .to.eql(
                [1, ethers.constants.Zero, [amount]]
            );
    });

    it ("owner interact billing function (B)", async () => {
        const amount = ethers.utils.parseUnits("40", 6);

        await expect(
            payment.billing(
                [id],
                [amount]
            )
        )
            .to.emit(
                payment,
                "SubscriptionBilling"
            )
            .withArgs(
                [id],
                [amount],
                [ethers.constants.Zero]
            )

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("90", 6), amount]
            );
        
        expect(
            await payment.getUserAccount(user.address, [usdt.address])
        )
            .to.eql(
                [0, ethers.constants.Zero, [ethers.constants.Zero]]
            );

        expect(
            await payment.getUserAccount(business.address, [usdt.address])
        )
            .to.eql(
                [1, ethers.constants.Zero, [ethers.utils.parseUnits("60", 6)]]
            );
    });

    it ("user interact depositSecurity function", async () => {
        const amount = ethers.utils.parseUnits("10", 6);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).depositSecurity(id, usdt.address, amount)
        )
            .to.emit(
                payment,
                "DepositSecurity"
            )
            .withArgs(
                user.address,
                usdt.address,
                amount,
                id
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("100", 6), ethers.utils.parseUnits("40", 6)]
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
            payment.connect(user).withdrawSecurity(id, user.address, quota)
        )
            .to.emit(
                payment,
                "WithdrawSecurity"
            )
            .withArgs(
                user.address,
                usdt.address,
                user.address,
                quota,
                id
            );

        expect(
            await payment.getService(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("80", 6), ethers.utils.parseUnits("40", 6)]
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
                usdt.address,
                amount,
                amount,
                ethers.constants.Zero
            );

        expect(
            await payment.getUserAccount(user.address, [usdt.address])
        )
            .to.eql(
                [0, ethers.constants.Zero, [amount]]
            );

        expect(
            await payment.getUserAccount(business.address, [usdt.address])
        )
            .to.eql(
                [1, ethers.constants.Zero, [ethers.utils.parseUnits("100", 6)]]
            );
        
        expect(
            await payment.getService(id)
        )
            .to.eql(
                [true, usdt.address, user.address, business.address, ethers.constants.Zero, amount]
            );
    });

    it ("user interact withdrawBalance function", async () => {
        const amount = await payment.getTokenBalance(user.address, usdt.address);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).withdrawBalance(usdt.address, user.address, amount)
        )
            .to.emit(
                payment,
                "WithdrawBalance"
            )
            .withArgs(
                user.address,
                usdt.address,
                user.address,
                amount
            );

        expect(
            await payment.getTokenBalance(user.address, usdt.address)
        )
            .to.eql(
                ethers.constants.Zero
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
                    usdt.address,
                    deposit,
                    ethers.constants.Zero,
                    ethers.constants.Zero
                );
    
            expect(
                await payment.getTokenBalance(owner.address, usdt.address)
            )
                .to.eql(
                    ethers.constants.Zero
                );
            
            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    ethers.utils.parseUnits("200", 6)
                );
            
            expect(
                await payment.getService(key)
            )
                .to.eql(
                    [true, usdt.address, owner.address, business.address, ethers.constants.Zero, deposit.div(2)]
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
            const balance = await payment.getTokenBalance(business.address, usdt.address);
            
            await expect(
                payment.settle(key, usdt.address, owner.address, business.address)
            )
                .to.emit(
                    payment,
                    "OneTimePayment"
                )
                .withArgs(
                    key,
                    owner.address,
                    business.address,
                    usdt.address,
                    amount,
                    ethers.constants.Zero
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    balance.add(amount)
                );
        });

    });

});