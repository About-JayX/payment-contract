import fs from "fs";

const path = "./.address.json";

export function get_contract_address() {
    let address: { [key: string]: any } = {};

    try {
        let data = fs.readFileSync(path, "utf-8");
        let obj = JSON.parse(data);
        for (let key in obj) {
            address[key] = obj[key];
        }
    } catch (ignore) { }

    return address;
}

export function save_contract_address(address: { [key: string]: any }) {
    fs.writeFileSync(
        path,
        JSON.stringify(address, null, "\t")
    )
}

export function feeRatioConvert(percent: number) {
    return parseInt(`${percent * 1000}`);
}

export function discountConvert(percent: number) {
    return parseInt(`${percent * 10}`);
}