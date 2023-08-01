import { createPublicClient, decodeEventLog, getAddress, http, stringify, zeroAddress } from "viem";
import { arbitrumGoerli } from "viem/chains";
import { paymentABI } from "../.abi"

const paymentEvents = [
    "DepositBalance",
    "DepositSecurity",
    "WithdrawBalance",
    "WithdrawSecurity",
    "SubscribeService",
    "SubscriptionBilling",
    "SettlementAssets",
    "TerminateService"
]

interface TransactionData {
    chainId: number; // 网络ID
    transactionHash: string; // 交易哈希 | key
    logIndex: number; // 事件index | key
    eventName: string; // 事件名称 | key
    user: string; // 用户钱包地址
    customer: string; // 交易对象地址
    date: bigint; // 时间戳web
    token: string; // 货币地址
    value: bigint; // 交易金额
    detail: string; // 事件细节 
}

interface SubscriptionData {
    chainId: number; // 网络ID
    transactionHash: string; // 交易哈希 ｜ key
    logIndex: number; // 事件index | key
    date: bigint; // 时间戳
    subscriptionId: string; // 订单号
    buyer: string; // 用户地址
    seller: string; // 商家地址
    token: string; // 货币地址
    value: bigint; // 金额
    terminated: boolean; // 是否终止
}

const publicClient = createPublicClient({
    chain: arbitrumGoerli,
    transport: http(`https://arb-goerli.g.alchemy.com/v2/${process.env.ARBITRUM_TESTNET_RPC_KEY}`)
});

const fromBlock = 30137492n;

const handlePaymentLogs = async (logs: any) => {
    for (const log of logs) {
        const { transactionHash, logIndex, data, topics, blockNumber } = log;

        const { timestamp } = await publicClient.getBlock({ blockNumber });

        const eventData = decodeEventLog({
            abi: paymentABI,
            data,
            topics
        });

        // handleTransactionEvent(transactionHash, logIndex, timestamp, eventData);
        handleSubscriptionEvent(transactionHash, logIndex, timestamp, eventData);
        // this.handleBillingEvent(transactionHash, logIndex, timestamp, eventData);
    }
}

const handleSubscriptionEvent = async (
    txHash: string,
    logIndex: number,
    timestamp: bigint,
    { eventName, args }: any,
) => {
    if (eventName === "SubscribeService") {
        const data: SubscriptionData = {
            chainId: publicClient.chain.id,
            transactionHash: txHash,
            logIndex: logIndex,
            date: timestamp,
            subscriptionId: args.id,
            buyer: args.buyer,
            seller: args.seller,
            token: args.token,
            value: args.security,
            terminated: false
        }

        console.log(data);
        return;
    }
}

const handleTransactionEvent = async (
    txHash: string,
    logIndex: number,
    timestamp: bigint,
    { eventName, args }: any,
) => {
    if (!paymentEvents.includes(eventName)) return;

    const common = {
        chainId: publicClient.chain.id,
        transactionHash: txHash,
        logIndex: logIndex,
        eventName: eventName,
        date: timestamp,
        detail: stringify(args)
    }

    if (eventName === "SubscribeService") {
        const buyer: TransactionData = {
            ...common,
            user: args.buyer,
            customer: args.seller,
            token: args.token,
            value: args.security
        }

        const seller: TransactionData = {
            ...common,
            user: args.seller,
            customer: args.buyer,
            token: args.token,
            value: args.security
        }

        console.log(buyer);
        console.log(seller);
        return;
    }

    if (eventName === "TerminateService") {
        const buyer: TransactionData = {
            ...common,
            user: args.buyer,
            customer: args.seller,
            token: args.token,
            value: args.remaining
        }

        const seller: TransactionData = {
            ...common,
            user: args.seller,
            customer: args.buyer,
            token: args.token,
            value: args.amount
        }

        console.log(buyer);
        console.log(seller);
        return;
    }

    if (eventName === "OneTimePayment") {
        const payer: TransactionData = {
            ...common,
            user: args.payer,
            customer: args.receiver,
            token: args.token,
            value: args.amount
        }

        const receiver: TransactionData = {
            ...common,
            user: args.receiver,
            customer: args.payer,
            token: args.token,
            value: args.amount
        }

        console.log(payer);
        console.log(receiver);
        return;
    }

    if (eventName === "SubscriptionBilling") {
        const len = args.ids.length;

        for (let i = 0; i < len; i++) {
            const subscriptionId = args.ids[i];
            const amount = args.amounts[i]; // bigint
            const fee = args.fees[i]; // bigint

            const user = "0x0000" // 订阅在数据库中的 buyer 钱包地址
            const business = "0x000" // 订阅在数据库中 business 钱包地址
            const token = "0x000" // 该订阅使用的货币地址

            const buyer: TransactionData = {
                chainId: publicClient.chain.id,
                transactionHash: txHash,
                logIndex: logIndex,
                eventName: eventName,
                date: timestamp,
                detail: stringify({
                    subscriptionId: subscriptionId,
                    business: business,
                    amount: amount,
                    fee: fee
                }),
                user: user,
                customer: business,
                token: token,
                value: amount
            }

            const seller: TransactionData = {
                chainId: publicClient.chain.id,
                transactionHash: txHash,
                logIndex: logIndex,
                eventName: eventName,
                date: timestamp,
                detail: stringify({
                    subscriptionId: subscriptionId,
                    business: user,
                    amount: amount,
                    fee: fee
                }),
                user: business,
                customer: user,
                token: token,
                value: amount
            }

            console.log(buyer);
            console.log(seller);
        }
        return;
    }

    const data: TransactionData = {
        ...common,
        user: args.caller,
        customer: zeroAddress,
        token: args.token,
        value: args.amount
    }

    console.log(data);
}

const main = async () => {
    const latestBlock = await publicClient.getBlockNumber();

    const paymentFilter = await publicClient.createContractEventFilter({
        address: getAddress("0x868Aa190a4Bd8F3d089f2e3F6211FFE04A564AAA"),
        abi: paymentABI,
        fromBlock,
        toBlock: latestBlock
    });

    const paymentLogs = await publicClient.getFilterLogs({ filter: paymentFilter });
    handlePaymentLogs(paymentLogs);
}

main();