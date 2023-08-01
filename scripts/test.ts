import { createPublicClient, http, stringify } from 'viem';
import { polygonMumbai } from 'viem/chains';

export const publicClient = createPublicClient({
	chain: polygonMumbai,
	transport: http(),
});

const main = async () => {
	const obj = {
		id: 1234567890123456789n,
		name: 'Alice',
		age: 30,
		email: 'alice@example.com'
	};

	const res = stringify(obj);
	console.log(res);
	console.log(JSON.parse(res));
}

main();