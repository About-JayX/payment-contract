// @ts-nocheck
import { task } from "hardhat/config";

task("deploy-template", "")
    .setAction(async (args) => {
        console.log(`\n🌐 Deploying template contract to ${network.name}`);

        const factory = await ethers.getContractFactory("Template");
        const template = await factory.deploy();
        
        console.log(`\n🚧 Waiting transaction ${template.deployTransaction.hash} to be confirmed...`);
        await template.deployTransaction.wait();

        console.log(`done: ${template.address}`);
    });