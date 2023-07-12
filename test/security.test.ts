import { ethers } from "hardhat";
import { expect } from "chai";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { deployFixture } from "./common";

describe("Security test", () => {

    const subscribeFixture = async () => {
        const { payment, usdt, owner, user, business } = await loadFixture(deployFixture);

        const id = ethers.utils.formatBytes32String("123");
        const deposit = ethers.utils.parseUnits('1', 6);
        const predictAddress = await payment.getPredictAddress(id);

        const setAccountType = await payment.setAccountType(business.address, 1);
        await setAccountType.wait();

        const faucet = await usdt.connect(user).faucet(deposit);
        await faucet.wait();

        const transfer = await usdt.connect(user).transfer(predictAddress, deposit);
        await transfer.wait();

        const subscribe = await payment.subscribe(id, usdt.address, user.address, business.address);
        await subscribe.wait();

        return { payment, usdt, owner, user, business, id, deposit }
    }

    describe("ManagerFacet functions", () => {

        describe("registerToken", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).registerToken(user.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment } = await loadFixture(deployFixture);

                await expect(
                    payment.registerToken(ethers.constants.AddressZero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );
            });

        });

        describe("unregisterToken", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).unregisterToken(user.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment } = await loadFixture(deployFixture);

                await expect(
                    payment.unregisterToken(ethers.constants.AddressZero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );
            });

        });

        describe("setTemplateAddress", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).setTemplateAddress(user.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment } = await loadFixture(deployFixture);

                await expect(
                    payment.setTemplateAddress(ethers.constants.AddressZero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );
            });

        });

        describe("setBaseFee", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).setBaseFee(1000)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment } = await loadFixture(deployFixture);

                await expect(
                    payment.setBaseFee(100001)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidBaseFee"
                    );
            });

        });

        describe("setUserFeeDiscount", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).setUserFeeDiscount(user.address, 75)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.setUserFeeDiscount(ethers.constants.AddressZero, 75)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.setUserFeeDiscount(user.address, 101)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidFeeDiscount"
                    );
            });

        });

        describe("withdrawProtocolIncome", () => {

            it("Permission check", async () => {
                const { payment, usdt, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).withdrawProtocolIncome(usdt.address, user.address, 100)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment, usdt, user } = await loadFixture(deployFixture);

                await expect(
                    payment.withdrawProtocolIncome(ethers.constants.AddressZero, user.address, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.withdrawProtocolIncome(usdt.address, ethers.constants.AddressZero, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.withdrawProtocolIncome(usdt.address, user.address, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    );

                await expect(
                    payment.withdrawProtocolIncome(usdt.address, user.address, 100)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InsufficientBalance"
                    );
            });

        });

        describe("setAccountType", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(deployFixture);

                await expect(
                    payment.connect(user).setAccountType(user.address, 1)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment } = await loadFixture(deployFixture);

                await expect(
                    payment.setAccountType(ethers.constants.AddressZero, 1)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );
            });

        });

        describe("terminateByBusiness", () => {

            it("Permission check", async () => {
                const { payment, user, id, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.connect(user).terminateByBusiness(
                        id, deposit
                    )
                )
                    .to.revertedWithCustomError(
                        payment,
                        "UnauthService"
                    )
            });

            it("Args check", async () => {
                const { payment, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.terminateByBusiness(ethers.constants.HashZero, deposit)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );
            });

            it("Terminated check", async () => {
                const { payment, id, deposit } = await loadFixture(subscribeFixture);

                const tx = await payment.terminateByOwner(id, deposit);
                await tx.wait();

                await expect(
                    payment.terminateByBusiness(id, deposit)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "ServiceTerminated"
                    );
            });

            it("Overflow check", async () => {
                const { payment, business, id, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.connect(business).terminateByBusiness(id, deposit.mul(2))
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InsufficientBalance"
                    );
            });

        });

        describe("terminateByOwner", () => {

            it("Permission check", async () => {
                const { payment, user, id, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.connect(user).terminateByOwner(
                        id, deposit
                    )
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.terminateByOwner(ethers.constants.HashZero, deposit)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );
            });

            it("Terminated check", async () => {
                const { payment, id, deposit } = await loadFixture(subscribeFixture);

                const tx = await payment.terminateByOwner(id, deposit);
                await tx.wait();

                await expect(
                    payment.terminateByBusiness(id, deposit)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "ServiceTerminated"
                    );
            });

            it("Overflow check", async () => {
                const { payment, id, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.terminateByOwner(id, deposit.mul(2))
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InsufficientBalance"
                    );
            });

        });

    });

    describe("AccountFacet functions", () => {

        describe("depositBalance", () => {

            it("Args check", async () => {
                const { payment, usdt } = await loadFixture(deployFixture);

                await expect(
                    payment.depositBalance(ethers.constants.AddressZero, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.depositBalance(usdt.address, ethers.constants.Zero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    );
            });

        });

        describe("depositSecurity", () => {

            it("Args check", async () => {
                const { payment, usdt, id } = await loadFixture(subscribeFixture);

                await expect(
                    payment.depositSecurity(ethers.constants.HashZero, usdt.address, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );

                await expect(
                    payment.depositSecurity(id, usdt.address, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    );

                await expect(
                    payment.depositSecurity(id, payment.address, ethers.BigNumber.from(100))
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidToken"
                    );

            });

            it("Terminated check", async () => {
                const { payment, usdt, id, deposit } = await loadFixture(subscribeFixture);

                const tx = await payment.terminateByOwner(id, deposit);
                await tx.wait();

                await expect(
                    payment.depositSecurity(id, usdt.address, ethers.BigNumber.from(100))
                )
                    .to.revertedWithCustomError(
                        payment,
                        "ServiceTerminated"
                    );
            })

        });

        describe("withdrawBalance", () => {

            it("Args check", async () => {
                const { payment, usdt, user } = await loadFixture(deployFixture);

                await expect(
                    payment.withdrawBalance(usdt.address, ethers.constants.AddressZero, ethers.constants.Zero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.withdrawBalance(ethers.constants.AddressZero, user.address, ethers.constants.Zero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.withdrawBalance(usdt.address, user.address, ethers.constants.Zero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    );
            });

            it("overflow check", async () => {
                const { payment, usdt, user, } = await loadFixture(deployFixture);

                await expect(
                    payment.withdrawBalance(usdt.address, user.address, ethers.BigNumber.from(1))
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InsufficientBalance"
                    );
            });

        });

        describe("withdrawSecurity", () => {

            it("Permission check", async () => {
                const { payment, user, id } = await loadFixture(subscribeFixture);

                await expect(
                    payment.withdrawSecurity(id, user.address, 1)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "UnauthService"
                    );
            });

            it("Args check", async () => {
                const { payment, user, id } = await loadFixture(subscribeFixture);

                await expect(
                    payment.withdrawSecurity(ethers.constants.HashZero, user.address, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );

                await expect(
                    payment.withdrawSecurity(id, ethers.constants.AddressZero, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.withdrawSecurity(id, user.address, 0)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    )
            });

            it("Terminated check", async () => {
                const { payment, user, id, deposit } = await loadFixture(subscribeFixture);

                const tx = await payment.terminateByOwner(id, deposit);
                await tx.wait();

                await expect(
                    payment.connect(user).withdrawSecurity(id, user.address, 1)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "ServiceTerminated"
                    );
            });

            it("Overflow check", async () => {
                const { payment, user, id } = await loadFixture(subscribeFixture);

                await expect(
                    payment.connect(user).withdrawSecurity(id, user.address, 1)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InsufficientBalance"
                    )
            });

        });

    });

    describe("OrderFacet functions", () => {

        describe("subscribe", () => {

            it("Permission check", async () => {
                const { payment, usdt, user, business } = await loadFixture(deployFixture);

                const id = ethers.utils.formatBytes32String("test");
                const deposit = ethers.utils.parseUnits('1', 6);
                const predictAddress = await payment.getPredictAddress(id);

                const setAccountType = await payment.setAccountType(business.address, 1);
                await setAccountType.wait();

                const faucet = await usdt.connect(user).faucet(deposit);
                await faucet.wait();

                const transfer = await usdt.connect(user).transfer(predictAddress, deposit);
                await transfer.wait();

                await expect(
                    payment.connect(user).subscribe(id, usdt.address, user.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment, usdt, user, business } = await loadFixture(deployFixture);

                const id = ethers.utils.formatBytes32String("test");
                const deposit = ethers.utils.parseUnits('1', 6);
                const predictAddress = await payment.getPredictAddress(id);

                await expect(
                    payment.subscribe(ethers.constants.HashZero, usdt.address, user.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );

                await expect(
                    payment.subscribe(id, ethers.constants.AddressZero, user.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.subscribe(id, usdt.address, ethers.constants.AddressZero, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.subscribe(id, usdt.address, user.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    );

                const faucet = await usdt.connect(user).faucet(deposit);
                await faucet.wait();

                const transfer = await usdt.connect(user).transfer(predictAddress, deposit);
                await transfer.wait();

                await expect(
                    payment.subscribe(id, usdt.address, user.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AccountTypeLimit"
                    );
            });

            it("Token check", async () => {
                const { payment, usdt, user, business } = await loadFixture(deployFixture);

                const id = ethers.utils.formatBytes32String("test");
                const deposit = ethers.utils.parseUnits('1', 6);
                const predictAddress = await payment.getPredictAddress(id);

                const usdcFactory = await ethers.getContractFactory("MockERC20");
                const usdc = await usdcFactory.deploy("Circle USDC", "USDC");
                await usdc.deployed();

                const faucet = await usdc.connect(user).faucet(deposit);
                await faucet.wait();

                const transfer = await usdc.connect(user).transfer(predictAddress, deposit);
                await transfer.wait();

                await expect(
                    payment.subscribe(id, usdc.address, user.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidToken"
                    );
            });

        });

        describe("settle", () => {

            it("Permission check", async () => {
                const { payment, usdt, business } = await loadFixture(deployFixture);

                const id = ethers.utils.formatBytes32String("test");

                await expect(
                    payment.connect(business).settle(id, usdt.address, business.address, business.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        business.address
                    );
            });

            it("Args check", async () => {
                const { payment, usdt, user } = await loadFixture(deployFixture);

                const id = ethers.utils.formatBytes32String("test");

                await expect(
                    payment.settle(ethers.constants.HashZero, usdt.address, user.address, user.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );

                await expect(
                    payment.settle(id, ethers.constants.AddressZero, user.address, user.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.settle(id, usdt.address, ethers.constants.AddressZero, user.address)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );

                await expect(
                    payment.settle(id, usdt.address, user.address, ethers.constants.AddressZero)
                )
                    .to.revertedWithCustomError(
                        payment,
                        "AddressIsZero"
                    );
            });

        });

        describe("billing", () => {

            it("Permission check", async () => {
                const { payment, user } = await loadFixture(subscribeFixture);

                await expect(
                    payment.connect(user).billing(
                        [ethers.constants.HashZero],
                        [ethers.BigNumber.from(1)]
                    )
                )
                    .to.revertedWithCustomError(
                        payment,
                        "NotRoleAuthorizedError"
                    )
                    .withArgs(
                        ethers.constants.HashZero,
                        user.address
                    );
            });

            it("Args check", async () => {
                const { payment, id, deposit } = await loadFixture(subscribeFixture);

                await expect(
                    payment.billing(
                        [id, id],
                        [deposit]
                    )
                )
                    .to.revertedWithCustomError(
                        payment,
                        "ArrayMismatch"
                    );

                await expect(
                    payment.billing(
                        [ethers.constants.HashZero],
                        [deposit]
                    )
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidServiceID"
                    );

                await expect(
                    payment.billing(
                        [id],
                        [ethers.constants.Zero]
                    )
                )
                    .to.revertedWithCustomError(
                        payment,
                        "InvalidAmount"
                    );
            });

        });
    });

})