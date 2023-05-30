import { ethers } from "hardhat";
import { expect } from "chai";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { deployFixture } from "./common";

describe("Security test", () => {
    
    it ("non-owner cant interact setUSDTAddress function", async () => {
        const { payment, user } = await loadFixture(deployFixture);

        await expect(
            payment.connect(user).setUSDTAddress(user.address)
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

    it ("setUSDTAddress function check zero-address",async () => {
        const { payment } = await loadFixture(deployFixture);

        await expect(
            payment.setUSDTAddress(ethers.constants.AddressZero)
        )
            .to.revertedWithCustomError(
                payment,
                "AddressIsZero"
            );
    });

    it ("non-owner cant interact setTemplateAddress function", async () => {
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

    it ("setTemplateAddress function check zero-address", async () => {
        const { payment } = await loadFixture(deployFixture);

        await expect(
            payment.setTemplateAddress(ethers.constants.AddressZero)
        )
            .to.revertedWithCustomError(
                payment,
                "AddressIsZero"
            );
    });

    it ("non-owner cant interact setAccountType function", async () => {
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

    it ("setAccountType function check zero-address", async () => {
        const { payment } = await loadFixture(deployFixture);

        await expect(
            payment.setAccountType(ethers.constants.AddressZero, 1)
        )
            .to.revertedWithCustomError(
                payment,
                "AddressIsZero"
            );
    });

    it ("depositBalance function check zero value", async () => {
        const { payment } = await loadFixture(deployFixture);

        await expect(
            payment.depositBalance(ethers.constants.Zero)
        )
            .to.revertedWithCustomError(
                payment,
                "AmountIsZero"
            );
    });

    it ("withdrawBalance function check zero value", async () => {
        const { payment } = await loadFixture(deployFixture);
        
        await expect(
            payment.withdrawBalance(ethers.constants.Zero)
        )
            .to.revertedWithCustomError(
                payment,
                "InvalidValue"
            );
    });

    it ("withdrawBalance function amount cant exceed balance", async () => {
        const { payment } = await loadFixture(deployFixture);

        await expect(
            payment.withdrawBalance(ethers.BigNumber.from(1))
        )
            .to.revertedWithCustomError(
                payment,
                "InsufficientBalance"
            );
    });

    it ("non-owner cant interact settle function", async () => {
        const { payment, user } = await loadFixture(deployFixture);

        await expect(
            payment.connect(user).settle(ethers.utils.formatBytes32String("test"), user.address, user.address)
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

    it ("settle function check zero address", async () => {
        const { payment, user } = await loadFixture(deployFixture);

        await expect(
            payment.settle(ethers.utils.formatBytes32String("test"), ethers.constants.AddressZero, user.address)
        )
            .to.revertedWithCustomError(
                payment,
                "AddressIsZero"
            );

        await expect(
            payment.settle(ethers.utils.formatBytes32String("test"), user.address, ethers.constants.AddressZero)
        )
            .to.revertedWithCustomError(
                payment,
                "AddressIsZero"
            );
    });

    describe("subscribe test", () => {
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

        it ("non-owner cant interact subscribe function",async () => {
            const { payment, id, user } = await loadFixture(subscribeFixture);

            await expect(
                payment.connect(user).subscribe(id, user.address, user.address, user.address)
            )
                .to.revertedWithCustomError(
                    payment,
                    "NotRoleAuthorizedError"
                )
                .withArgs(
                    ethers.constants.HashZero,
                    user.address
                );
        })

        it ("cant subscribe to an existing id", async () => {
            const { payment, usdt, id, user, business } = await loadFixture(subscribeFixture);

            await expect(
                payment.subscribe(id, usdt.address, user.address, business.address)
            )
                .to.revertedWith("ERC1167: create2 failed");
        });

        it ("cant subscribe to an non-busniess address", async () => {
            const { payment, usdt, owner, user } = await loadFixture(subscribeFixture);

            const id = ethers.utils.formatBytes32String("234");
            await expect(
                payment.subscribe(id, usdt.address, owner.address, user.address)
            )
                .to.revertedWithCustomError(
                    payment,
                    "AccountTypeLimit"
                );
        });

        it ("subscribe function check zero-address", async () => {
            const { payment, user } = await loadFixture(subscribeFixture);

            const id = ethers.utils.formatBytes32String("234");
            const zero = ethers.constants.AddressZero;

            await expect(
                payment.subscribe(id, zero, user.address, user.address)
            )
                .to.revertedWithCustomError(
                    payment,
                    "AddressIsZero"
                );

            await expect(
                payment.subscribe(id, user.address, zero, user.address)
            )
                .to.revertedWithCustomError(
                    payment,
                    "AddressIsZero"
                );
        })

        it ("non-busniess cant interact terminateByBusiness function", async () => {
            const { payment, id, deposit } = await loadFixture(subscribeFixture);
    
            await expect(
                payment.terminateByBusiness(id, deposit)
            )
                .to.revertedWithCustomError(
                    payment,
                    "InvalidService"
                );
        });

        it ("non-owner cant interact terminateByOwner function", async () => {
            const { payment, user, id, deposit } = await loadFixture(subscribeFixture);

            await expect(
                payment.connect(user).terminateByOwner(id, deposit)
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

        it ("terminateByOwner function amount cant exceed deposit", async () => {
            const { payment, id, deposit } = await loadFixture(subscribeFixture);

            await expect(
                payment.terminateByOwner(id, deposit.add(ethers.BigNumber.from(1)))
            )
                .to.revertedWithCustomError(
                    payment,
                    "InsufficientSecurity"
                );
        });

        it ("cant interact terminate function when subscription ended", async () => {
            const { payment, id, deposit } = await loadFixture(subscribeFixture);

            const tx = await payment.terminateByOwner(id, deposit);
            await tx.wait();

            await expect(
                payment.terminateByOwner(id, deposit)
            )
                .to.revertedWithCustomError(
                    payment,
                    "ServiceIsTerminate"
                );
        });

        it ("non-owner cant interact billing function", async () => {
            const { payment, user, id, deposit } = await loadFixture(subscribeFixture);

            await expect(
                payment.connect(user).billing(
                    [id],
                    [deposit]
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

        it ("billing function check array match", async () => {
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
        });

        it ("depositSecurity function check zero value", async () => {
            const { payment, id } = await loadFixture(subscribeFixture);

            await expect(
                payment.depositSecurity(id, ethers.constants.Zero)
            )
                .to.revertedWithCustomError(
                    payment,
                    "AmountIsZero"
                );
        });

        it ("cant interact depositSecurity function when subscription ended", async () => {
            const { payment, id, deposit } = await loadFixture(subscribeFixture);

            const tx = await payment.terminateByOwner(id, deposit);
            await tx.wait();

            await expect(
                payment.depositSecurity(id, ethers.BigNumber.from(1))
            )
                .to.revertedWithCustomError(
                    payment,
                    "ServiceIsTerminate"
                );
        });

        it ("non-buyer cant interact withdrawSecurity function", async () => {
            const { payment, id } = await loadFixture(subscribeFixture);

            await expect(
                payment.withdrawSecurity(id, ethers.BigNumber.from(1))
            )
                .to.revertedWithCustomError(
                    payment,
                    "InvalidService"
                );
        });

        it ("withdrawSecurity function amount cant exceed balance", async () => {
            const { payment, user, id } = await loadFixture(subscribeFixture);
    
            await expect(
                payment.connect(user).withdrawSecurity(id, ethers.BigNumber.from(1))
            )
                .to.revertedWithCustomError(
                    payment,
                    "InsufficientBalance"
                );
        });

        it ("cant interact withdrawSecurity function when subscription ended", async () => {
            const { payment, user, id, deposit } = await loadFixture(subscribeFixture);

            const tx = await payment.terminateByOwner(id, deposit);
            await tx.wait();

            await expect(
                payment.connect(user).withdrawSecurity(id, ethers.BigNumber.from(1))
            )
                .to.revertedWithCustomError(
                    payment,
                    "ServiceIsTerminate"
                );
        });

    });

})