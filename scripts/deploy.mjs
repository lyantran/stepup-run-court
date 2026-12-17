// Run only with a throwaway Studionet key you control:
// GENLAYER_PRIVATE_KEY=0x... npm run deploy:contract
import { readFileSync } from 'node:fs';
import { createAccount, createClient, isSuccessful } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';

const key = process.env.GENLAYER_PRIVATE_KEY;
if (!key || !/^0x[a-fA-F0-9]{64}$/.test(key)) throw new Error('Set GENLAYER_PRIVATE_KEY to a throwaway Studionet key.');
const account = createAccount(key);
const client = createClient({ chain: studionet, account });
const code = new Uint8Array(readFileSync(new URL('../contracts/stepup_run_court.py', import.meta.url)));
const hash = await client.deployContract({ code, args: [] });
console.log('Deploy transaction:', hash);
const tx = await client.waitForFinalization({ hash });
if (!isSuccessful(tx)) throw new Error(`Deploy failed: ${tx.statusName} / ${tx.txExecutionResultName}`);
const address = tx.txDataDecoded?.contractAddress ?? tx.recipient;
console.log('Contract address:', address);
console.log(`Set VITE_CONTRACT_ADDRESS=${address} before building the frontend.`);
