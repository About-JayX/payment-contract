import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"
import { deployFixture } from "./common"
import { MockERC20 } from "../typechain-types"
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers"
import { ethers } from "hardhat"
import { expect } from "chai"
import { feeRatioConvert, discountConvert } from "../scripts/common"

describe("Service fee test", () => {

    const faucet = async (usdt: MockERC20, account: SignerWithAddress) => {
        const tx = await usdt.connect(account).faucet(ethers.utils.parseUnits("100", 6));
        await tx.wait();
    }

    const feeFixture = async () => {
        const { payment, usdt, owner, manager,user, business } = await loadFixture(deployFixture);

        await faucet(usdt, owner);
        await faucet(usdt, user);
        await faucet(usdt, business);

        const feeRatio = ethers.BigNumber.from(feeRatioConvert(1));
        const setBaseFee = await payment.connect(manager).setBaseFee(feeRatio);
        await setBaseFee.wait();

        return { payment, usdt, owner, manager, user, business, feeRatio };
    }

    const subscribeFixture = async () => {
        const { payment, usdt, owner, manager, user, business, feeRatio } = await loadFixture(feeFixture);

        const id = ethers.utils.formatBytes32String("subscribe-1");
        const deposit = ethers.utils.parseUnits("10", 6);
        const predictAddress = await payment.getPredictAddress(id);

        const transfer = await usdt.connect(user).transfer(predictAddress, deposit);
        await transfer.wait();

        const subscribe = await payment.connect(manager).subscribe(id, usdt.address, user.address, business.address);
        await subscribe.wait();

        const amount = ethers.utils.parseUnits("80", 6);
        const approve = await usdt.connect(user).approve(payment.address, amount);
        await approve.wait();
        const depositBalance = await payment.connect(user).depositBalance(usdt.address, amount);
        await depositBalance.wait();

        return { payment, usdt, owner, manager, user, business, id, deposit, feeRatio };
    }

    it("setBaseFee function test", async () => {
        const { payment, manager } = await loadFixture(deployFixture);

        const fee = ethers.BigNumber.from(feeRatioConvert(0.1));
        await expect(
            payment.connect(manager).setBaseFee(fee)
        )
            .to.emit(
                payment,
                "BaseFeeChanged"
            )
            .withArgs(
                fee
            );

        expect(
            await payment.getBaseFee()
        )
            .to.eql(
                fee
            )
    });

    it("setUserFeeDiscount function test", async () => {
        const { payment, manager, user } = await loadFixture(deployFixture);

        const discount = ethers.BigNumber.from(discountConvert(8));
        await expect(
            payment.connect(manager).setUserFeeDiscount(user.address, discount)
        )
            .to.emit(
                payment,
                "FeeDiscountChanged"
            )
            .withArgs(
                user.address,
                discount
            );

        expect(
            await payment.getUserFeeDiscount(user.address)
        )
            .to.eql(
                discount
            );
    });

    it("withdrawProtocolIncome function test", async () => {
        const { payment, usdt, owner, manager, user, business, feeRatio } = await loadFixture(feeFixture);

        const id = ethers.utils.formatBytes32String("one-time-payment-1");
        const predictAddress = await payment.getPredictAddress(id);
        const amount = ethers.utils.parseUnits("10", 6);
        const fee = amount.mul(feeRatio).div(100_000);

        const transfer = await usdt.transfer(predictAddress, amount);
        await transfer.wait();

        await expect(
            payment.connect(manager).settle(
                id,
                usdt.address,
                owner.address,
                business.address
            )
        )
            .to.emit(
                payment,
                "SettlementAssets"
            )
            .withArgs(
                id,
                owner.address,
                business.address,
                usdt.address,
                amount,
                fee
            );

        expect(await payment.getProtocolIncome(usdt.address)).to.eql(fee);

        const balance = await usdt.balanceOf(user.address);
        await expect(
            payment.withdrawProtocolIncome(usdt.address, user.address, fee)
        )
            .to.emit(
                payment,
                "WithdrawProtocolIncome"
            )
            .withArgs(
                owner.address,
                usdt.address,
                user.address,
                fee
            );

        expect(await usdt.balanceOf(user.address)).to.eql(balance.add(fee));
    })

    describe("One-Time-Payment fee test", () => {

        it("settle function test", async () => {
            const { payment, usdt, manager, business, feeRatio } = await loadFixture(feeFixture);

            const id = ethers.utils.formatBytes32String("one-time-payment-1");
            const predictAddress = await payment.getPredictAddress(id);
            const amount = ethers.utils.parseUnits("10", 6);
            const fee = amount.mul(feeRatio).div(100_000);

            const transfer = await usdt.transfer(predictAddress, amount);
            await transfer.wait();

            await expect(
                payment.connect(manager).settle(
                    id,
                    usdt.address,
                    business.address,
                    business.address
                )
            )
                .to.emit(
                    payment,
                    "SettlementAssets"
                )
                .withArgs(
                    id,
                    business.address,
                    business.address,
                    usdt.address,
                    amount,
                    fee
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

        it("settle function test [fee discount]", async () => {
            const { payment, usdt, manager, business, feeRatio } = await loadFixture(feeFixture);

            const id = ethers.utils.formatBytes32String("one-time-payment-1");
            const predictAddress = await payment.getPredictAddress(id);
            const amount = ethers.utils.parseUnits("10", 6);
            const discount = ethers.BigNumber.from(discountConvert(8.8));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.connect(manager).setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

            const transfer = await usdt.transfer(predictAddress, amount);
            await transfer.wait();

            await expect(
                payment.connect(manager).settle(
                    id,
                    usdt.address,
                    business.address,
                    business.address
                )
            )
                .to.emit(
                    payment,
                    "SettlementAssets"
                )
                .withArgs(
                    id,
                    business.address,
                    business.address,
                    usdt.address,
                    amount,
                    fee
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

    });

    describe("Subscribe fee test", () => {

        it("billing function test", async () => {
            const { payment, usdt, id, manager, business, feeRatio } = await loadFixture(subscribeFixture);

            const amount = ethers.utils.parseUnits("20", 6);
            const fee = amount.mul(feeRatio).div(100_000);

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
                    [fee]
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

        it("billing function test [fee discount]", async () => {
            const { payment, usdt, id, manager, business, feeRatio } = await loadFixture(subscribeFixture);

            const amount = ethers.utils.parseUnits("20", 6);
            const discount = ethers.BigNumber.from(discountConvert(9.5));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.connect(manager).setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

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
                    [fee]
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });
    });

    describe("Terminate fee test", () => {

        it("terminateByBusiness function test", async () => {
            const { payment, usdt, id, business, user, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const fee = amount.mul(feeRatio).div(100_000);

            const balance = await payment.getTokenBalance(user.address, usdt.address);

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
                    fee
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );
            expect(
                await payment.getTokenBalance(user.address, usdt.address)
            )
                .to.eql(
                    balance.add(amount)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

        it("terminateByBusiness function test [fee discount]", async () => {
            const { payment, usdt, id, manager, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const discount = ethers.BigNumber.from(discountConvert(7.5));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.connect(manager).setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

            const balance = await payment.getTokenBalance(user.address, usdt.address);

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
                    fee
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );
            expect(
                await payment.getTokenBalance(user.address, usdt.address)
            )
                .to.eql(
                    balance.add(amount)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

        it("terminateByManager function test", async () => {
            const { payment, usdt, id, manager, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const fee = amount.mul(feeRatio).div(100_000);

            const balance = await payment.getTokenBalance(user.address, usdt.address);

            await expect(
                payment.connect(manager).terminateByManager(id, amount)
            )
                .to.emit(
                    payment,
                    "TerminateService"
                )
                .withArgs(
                    id,
                    manager.address,
                    user.address,
                    business.address,
                    usdt.address,
                    amount,
                    amount,
                    fee
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );
            expect(
                await payment.getTokenBalance(user.address, usdt.address)
            )
                .to.eql(
                    balance.add(amount)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

        it("terminateByManager function test [fee discount]", async () => {
            const { payment, usdt, id, manager, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const discount = ethers.BigNumber.from(discountConvert(9.9));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.connect(manager).setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

            const balance = await payment.getTokenBalance(user.address, usdt.address);

            await expect(
                payment.connect(manager).terminateByManager(id, amount)
            )
                .to.emit(
                    payment,
                    "TerminateService"
                )
                .withArgs(
                    id,
                    manager.address,
                    user.address,
                    business.address,
                    usdt.address,
                    amount,
                    amount,
                    fee
                );

            expect(
                await payment.getTokenBalance(business.address, usdt.address)
            )
                .to.eql(
                    amount.sub(fee)
                );
            expect(
                await payment.getTokenBalance(user.address, usdt.address)
            )
                .to.eql(
                    balance.add(amount)
                );

            expect(
                await payment.getProtocolIncome(usdt.address)
            )
                .to.eql(fee);
        });

    });

});