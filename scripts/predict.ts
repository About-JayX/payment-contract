import { createPublicClient, encodePacked, getAddress, getContractAddress, http, keccak256, stringToHex } from "viem";
import { arbitrumGoerli } from "viem/chains";
import { paymentABI } from "../.abi";

const id = stringToHex("sdfjsdlfjl", { size: 32 });

const publciClient = createPublicClient({
    chain: arbitrumGoerli,
    transport: http()
});

const fetch = async () => {

    console.log(id);

    const address = await publciClient.readContract({
        address: getAddress("0xe10f16bde85c70e589d232ca6d37c1fb14bdec62"),
        abi: paymentABI,
        functionName: "getPredictAddress",
        args: [id]
    });

    console.log(`fetch: ${address}`);

    const gene = predictDeterministicAddress(
        "0x851a3f9f9e6d132198db72971191319886aad581",
        id,
        "0xe10f16bde85c70e589d232ca6d37c1fb14bdec62"
    )


    console.log(`genea: ${gene}`);
}

function predictDeterministicAddress(implementation: string, salt: string, deployer: string) {
    let assembly = `3d602d80600a3d3981f3363d3d373d3d3d363d73${implementation.toLowerCase().slice(2)}5af43d82803e903d91602b57fd5bf3ff${deployer.toLowerCase().slice(2)}${salt.slice(2)}`
    assembly += keccak256(encodePacked(['bytes'], ["0x" + assembly.slice(0, 110) as any])).slice(2)
    return getAddress("0x" + keccak256(encodePacked(['bytes'], ["0x" + assembly.slice(110, 280) as any])).slice(-40))
}

fetch();