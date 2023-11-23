import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers";
import { IPayment, MockERC20 } from "../typechain-types";
import { ethers } from "hardhat";
import { expect } from "chai";
import { deployFixture } from "./common";

let usdt: MockERC20;
let payment: IPayment;

let owner: SignerWithAddress;
let manager: SignerWithAddress;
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
        manager = result["manager"];
        user = result["user"];
        business = result["business"];

        const ownerFaucet = await usdt.faucet(value);
        await ownerFaucet.wait();
        const userFaucet = await usdt.connect(user).faucet(value);
        await userFaucet.wait();
        const managerFaucet = await usdt.connect(manager).faucet(value);
        await managerFaucet.wait();

        const ownerApprove = await usdt.approve(payment.address, value);
        await ownerApprove.wait();
        const userApprove = await usdt.connect(user).approve(payment.address, value);
        await userApprove.wait();
    });

    it("user interact depositBalance function", async () => {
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
            await payment.getTokenBalance(user.address, usdt.address)
        )
            .to.eql(amount);

        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.sub(amount));
    });

    it("user interact withdrawBalance function", async () => {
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

    it("user & reseller enstablish subscription", async () => {
        const amount = ethers.utils.parseUnits("100", 6);
        const half = amount.div(2);
        const predictAddress = await payment.getPredictAddress(id);

        const transfer = await usdt.connect(user).transfer(predictAddress, amount);
        await transfer.wait();

        await expect(
            payment.connect(manager).subscribe(id, usdt.address, user.address, business.address, half, half)
        )
            .to.emit(
                payment,
                "SubEstablished"
            )
            .withArgs(
                id,
                user.address,
                business.address,
                usdt.address,
                half,
                half
            );

        expect(
            await payment.getSubscription(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, half, half]
            );
    });

    it("user & reseller enstablish subscription (overflow)", async () => {
        const overflowId = ethers.utils.formatBytes32String("TS");
        const amount = ethers.utils.parseUnits("100", 6);
        const half = amount.div(2);
        const predictAddress = await payment.getPredictAddress(overflowId);

        const transfer = await usdt.connect(manager).transfer(predictAddress, amount.mul(2));
        await transfer.wait();

        await expect(
            payment.connect(manager).subscribe(overflowId, usdt.address, user.address, business.address, half, half)
        )
            .to.emit(
                payment,
                "SubEstablished"
            )
            .withArgs(
                overflowId,
                user.address,
                business.address,
                usdt.address,
                half,
                half
            );

        expect(
            await payment.getSubscription(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, half, half]
            );
        
        expect(
            await payment.getProtocolIncome(usdt.address)
        )
            .to.eql(amount);
    });


    it("owner interact billing function", async () => {
        const amount = ethers.utils.parseUnits("20", 6);

        await expect(
            payment.connect(manager).billing(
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
            await payment.getSubscription(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("50", 6), ethers.utils.parseUnits("30", 6)]
            );

        expect(
            await payment.getTokenBalance(business.address, usdt.address)
        )
            .to.eql(amount);
    });

    it("user interact increaseSubDeposit function", async () => {
        const amount = ethers.utils.parseUnits("10", 6);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).increaseSubDeposit(id, amount)
        )
            .to.emit(
                payment,
                "IncreaseSubDeposit"
            )
            .withArgs(
                user.address,
                usdt.address,
                amount,
                id
            );

        expect(
            await payment.getSubscription(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("60", 6), ethers.utils.parseUnits("30", 6)]
            );

        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.sub(amount));
    })

    it("user interact increaseSubBalance function", async () => {
        const amount = ethers.utils.parseUnits("10", 6);
        const balance = await usdt.balanceOf(user.address);

        await expect(
            payment.connect(user).increaseSubBalance(id, amount)
        )
            .to.emit(
                payment,
                "IncreaseSubBalance"
            )
            .withArgs(
                user.address,
                usdt.address,
                amount,
                id
            );

        expect(
            await payment.getSubscription(id)
        )
            .to.eql(
                [false, usdt.address, user.address, business.address, ethers.utils.parseUnits("60", 6), ethers.utils.parseUnits("40", 6)]
            );

        expect(
            await usdt.balanceOf(user.address)
        )
            .to.eql(balance.sub(amount));
    });

    it("manager interact terminate function", async () => {
        const v1 = ethers.utils.parseUnits("40", 6);
        const v2 = ethers.utils.parseUnits("30", 6);
        const { deposit, balance } = await payment.getSubscription(id);
        const ub = await payment.getTokenBalance(user.address, usdt.address);
        const bb = await payment.getTokenBalance(business.address, usdt.address);

        await expect(
            payment.connect(manager).terminate(id, v1, v2)
        )
            .to.emit(
                payment,
                "SubTerminated"
            )
            .withArgs(
                id,
                user.address,
                business.address,
                usdt.address,
                deposit.add(balance).sub(v1.add(v2)),
                v1.add(v2),
                ethers.constants.Zero
            );

        expect(
            await payment.getTokenBalance(user.address, usdt.address)
        )
            .to.eql(ub.add(deposit.add(balance).sub(v1.add(v2))));

        expect(
            await payment.getTokenBalance(business.address, usdt.address)
        )
            .to.eql(bb.add(v1.add(v2)));

        expect(
            await payment.getSubscription(id)
        )
            .to.eql(
                [true, usdt.address, user.address, business.address, ethers.constants.Zero, ethers.constants.Zero]
            );
    });

    describe("SettlementAssets test", () => {

        const key = ethers.utils.formatBytes32String("888");
        const amount = ethers.utils.parseUnits("1", 6);

        before(async () => {
            const predictAddress = await payment.getPredictAddress(key);

            const transfer = await usdt.transfer(predictAddress, amount);
            await transfer.wait();
        });

        it("owner interact settle function", async () => {
            const balance = await payment.getTokenBalance(business.address, usdt.address);

            await expect(
                payment.connect(manager).settle(key, usdt.address, owner.address, business.address)
            )
                .to.emit(
                    payment,
                    "SettlementAssets"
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