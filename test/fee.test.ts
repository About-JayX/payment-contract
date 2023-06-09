import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"
import { deployFixture } from "./common"
import { MockUSDT } from "../typechain-types"
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers"
import { ethers } from "hardhat"
import { expect } from "chai"
import { feeRatioConvert, discountConvert } from "../scripts/common"

describe("Service fee test", () => {

    it ("setBaseFee function test", async () => {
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

    it ("setUserFeeDiscount function test", async () => {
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
    })

    describe("One-Time-Payment test", () => {

        const faucet = async (usdt: MockUSDT, account: SignerWithAddress) => {
            const tx = await usdt.faucet(ethers.utils.parseUnits("100", 6));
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
    
        it ("settle function test", async () => {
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

        it ("settle function test (fee discount)", async () => {
            const { payment, usdt, owner, business, feeRatio } = await loadFixture(feeFixture);
    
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

    })
})