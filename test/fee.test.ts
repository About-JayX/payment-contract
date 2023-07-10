import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"
import { deployFixture } from "./common"
import { MockUSDT } from "../typechain-types"
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers"
import { ethers } from "hardhat"
import { expect } from "chai"
import { feeRatioConvert, discountConvert } from "../scripts/common"

describe("Service fee test", () => {

    const faucet = async (usdt: MockUSDT, account: SignerWithAddress) => {
        const tx = await usdt.connect(account).faucet(ethers.utils.parseUnits("100", 6));
        await tx.wait();
    }

    const feeFixture = async () => {
        const { payment, usdt, owner, user, business } = await loadFixture(deployFixture);

        await faucet(usdt, owner);
        await faucet(usdt, user);
        await faucet(usdt, business);

        const feeRatio = ethers.BigNumber.from(feeRatioConvert(1));
        const setBaseFee = await payment.setBaseFee(feeRatio);
        await setBaseFee.wait();

        return { payment, usdt, owner, user, business, feeRatio };
    }

    const subscribeFixture = async () => {
        const { payment, usdt, owner, user, business, feeRatio } = await loadFixture(feeFixture);

        const id = ethers.utils.formatBytes32String("subscribe-1");
        const deposit = ethers.utils.parseUnits("10", 6);
        const predictAddress = await payment.getPredictAddress(id);

        const setAccountType = await payment.setAccountType(business.address, 1);
        await setAccountType.wait();

        const transfer = await usdt.connect(user).transfer(predictAddress, deposit);
        await transfer.wait();

        const subscribe = await payment.subscribe(id, usdt.address, user.address, business.address);
        await subscribe.wait();

        const amount = ethers.utils.parseUnits("80", 6);
        const approve = await usdt.connect(user).approve(payment.address, amount);
        await approve.wait();
        const depositBalance = await payment.connect(user).depositBalance(amount);
        await depositBalance.wait();

        return { payment, usdt, owner, user, business, id, deposit, feeRatio };
    }

    it("setBaseFee function test", async () => {
        const { payment } = await loadFixture(deployFixture);

        const fee = ethers.BigNumber.from(feeRatioConvert(0.1));
        await expect(
            payment.setBaseFee(fee)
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
        const { payment, user } = await loadFixture(deployFixture);

        const discount = ethers.BigNumber.from(discountConvert(8));
        await expect(
            payment.setUserFeeDiscount(user.address, discount)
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
            await payment.getUserAccount(user.address)
        )
            .to.eql(
                [0, ethers.constants.Zero, discount]
            );
    });

    it("withdrawServiceIncome function test", async () => {
        const { payment, usdt, user, business, feeRatio } = await loadFixture(feeFixture);

        const id = ethers.utils.formatBytes32String("one-time-payment-1");
        const predictAddress = await payment.getPredictAddress(id);
        const amount = ethers.utils.parseUnits("10", 6);
        const fee = amount.mul(feeRatio).div(100_000);

        const transfer = await usdt.transfer(predictAddress, amount);
        await transfer.wait();

        const settle = await payment.settle(
            id,
            usdt.address,
            business.address
        );
        await settle.wait();

        expect(await payment.getServiceIncome()).to.eql(fee);

        const balance = await usdt.balanceOf(user.address);
        const tx = await payment.withdrawServiceIncome(user.address, fee);
        await tx.wait();

        expect(await usdt.balanceOf(user.address)).to.eql(balance.add(fee));
    })

    describe("One-Time-Payment fee test", () => {

        it("settle function test", async () => {
            const { payment, usdt, business, feeRatio } = await loadFixture(feeFixture);

            const id = ethers.utils.formatBytes32String("one-time-payment-1");
            const predictAddress = await payment.getPredictAddress(id);
            const amount = ethers.utils.parseUnits("10", 6);
            const fee = amount.mul(feeRatio).div(100_000);

            const transfer = await usdt.transfer(predictAddress, amount);
            await transfer.wait();

            await expect(
                payment.settle(
                    id,
                    usdt.address,
                    business.address
                )
            )
                .to.emit(
                    payment,
                    "OneTimePayment"
                )
                .withArgs(
                    id,
                    business.address,
                    usdt.address,
                    amount,
                    fee
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [0, amount.sub(fee), ethers.constants.Zero]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

        it("settle function test [fee discount]", async () => {
            const { payment, usdt, business, feeRatio } = await loadFixture(feeFixture);

            const id = ethers.utils.formatBytes32String("one-time-payment-1");
            const predictAddress = await payment.getPredictAddress(id);
            const amount = ethers.utils.parseUnits("10", 6);
            const discount = ethers.BigNumber.from(discountConvert(8.8));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

            const transfer = await usdt.transfer(predictAddress, amount);
            await transfer.wait();

            await expect(
                payment.settle(
                    id,
                    usdt.address,
                    business.address
                )
            )
                .to.emit(
                    payment,
                    "OneTimePayment"
                )
                .withArgs(
                    id,
                    business.address,
                    usdt.address,
                    amount,
                    fee
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [0, amount.sub(fee), discount]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

    });

    describe("Subscribe fee test", () => {

        it("billing function test", async () => {
            const { payment, id, business, feeRatio } = await loadFixture(subscribeFixture);

            const amount = ethers.utils.parseUnits("20", 6);
            const fee = amount.mul(feeRatio).div(100_000);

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
                    [fee]
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, amount.sub(fee), ethers.constants.Zero]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

        it("billing function test [fee discount]", async () => {
            const { payment, id, business, feeRatio } = await loadFixture(subscribeFixture);

            const amount = ethers.utils.parseUnits("20", 6);
            const discount = ethers.BigNumber.from(discountConvert(9.5));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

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
                    [fee]
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, amount.sub(fee), discount]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });
    });

    describe("Terminate fee test", () => {

        it("terminateByBusiness function test", async () => {
            const { payment, id, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const fee = amount.mul(feeRatio).div(100_000);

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
                    amount,
                    fee
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, amount.sub(fee), ethers.constants.Zero]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

        it("terminateByBusiness function test [fee discount]", async () => {
            const { payment, id, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const discount = ethers.BigNumber.from(discountConvert(7.5));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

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
                    amount,
                    fee
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, amount.sub(fee), discount]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

        it("terminateByOwner function test", async () => {
            const { payment, id, owner, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const fee = amount.mul(feeRatio).div(100_000);

            await expect(
                payment.terminateByOwner(id, amount)
            )
                .to.emit(
                    payment,
                    "TerminateService"
                )
                .withArgs(
                    id,
                    owner.address,
                    user.address,
                    business.address,
                    amount,
                    fee
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, amount.sub(fee), ethers.constants.Zero]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

        it("terminateByOwner function test [fee discount]", async () => {
            const { payment, id, owner, user, business, feeRatio, deposit } = await loadFixture(subscribeFixture);

            const amount = deposit.div(2);
            const discount = ethers.BigNumber.from(discountConvert(9.9));
            const fee = amount.mul(feeRatio).mul(discount).div(10_000_000);

            const setUserFeeDiscount = await payment.setUserFeeDiscount(business.address, discount);
            await setUserFeeDiscount.wait();

            await expect(
                payment.terminateByOwner(id, amount)
            )
                .to.emit(
                    payment,
                    "TerminateService"
                )
                .withArgs(
                    id,
                    owner.address,
                    user.address,
                    business.address,
                    amount,
                    fee
                );

            expect(
                await payment.getUserAccount(business.address)
            )
                .to.eql(
                    [1, amount.sub(fee), discount]
                );

            expect(
                await payment.getServiceIncome()
            )
                .to.eql(fee);
        });

    });

});