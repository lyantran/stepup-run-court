# StepUp Run Court

A live GenLayer dApp that adjudicates disputed fitness-reward runs with context, not just step counting.

A runner submits distance, duration, cadence, heart rate, route evidence, and the reason a reward was disputed. The GenLayer Intelligent Contract calculates deterministic pace/plausibility flags, asks an LLM leader for a structured verdict, and requires validators to independently re-judge the same evidence. The consensus result — `REWARD`, `NO_REWARD`, or `MANUAL_REVIEW` — is stored on-chain with confidence and reasoning.

## Why GenLayer?

A normal smart contract can check `distance / time`, but it cannot judge whether GPS gaps, cadence, heart rate, route shape, and a dispute explanation make sense together. StepUp Run Court uses GenLayer's Equivalence Principle for that judgment:

1. Deterministic checks flag impossible pace, cadence, or heart-rate ranges.
2. The leader LLM returns `{ verdict, confidence, reasoning }`.
3. Every validator independently reruns the judgment.
4. A verdict is accepted only when it matches and confidence is within 20 points.
5. Only the consensus record is written to contract storage.

Evidence text is explicitly treated as untrusted data in the prompt, reducing prompt-injection risk from submitted route/dispute text.

## Architecture

- `contracts/stepup_run_court.py` — GenLayer Intelligent Contract (Python/GenVM)
- `src/main.js` — browser frontend using `genlayer-js` 2.2.1 and an EIP-1193 wallet
- `scripts/deploy.mjs` — Studionet deployment script using a throwaway key supplied by the deployer
- `.github/workflows/pages.yml` — GitHub Pages deployment for the static frontend

Network: **GenLayer Studionet** (`studionet`, chain ID 61999, RPC `https://studio.genlayer.com/api`).

Live demo: https://lyantran.github.io/stepup-run-court/

Deployed contract: `0xF3905BfDe34732e364E9Bd24b21DB2250D764970`

Deploy transaction: `0x13ff2b11312f8d867fa9c904600c6b2779af87ebe83af4653506ccd4cf2f7573`

Verified sample case: `demo-mxrnimzc` — verdict `REWARD`, confidence 90, submit transaction `0xff2f28295cf49560b0226b75458fbc26353299e981ebddb0d4a94fae8edfa626`.

## Run locally

```bash
npm install
cp .env.example .env
# Put the deployed contract address in .env
npm run dev
```

Open the Vite URL, connect OKX Wallet/MetaMask, refresh cases, or submit a new case. The wallet signs every write; the app never asks for or stores a private key.

## Deploy the contract

Option A — GenLayer Studio (recommended for the project owner):

1. Open https://studio.genlayer.com/
2. Add `contracts/stepup_run_court.py` from file.
3. Open **Run and Debug** and click **Deploy** on Studionet.
4. Copy the deployed contract address.
5. Set `VITE_CONTRACT_ADDRESS` to that address and rebuild/redeploy the frontend.

Option B — script with a throwaway Studionet account:

```bash
GENLAYER_PRIVATE_KEY=0xYOUR_THROWAY_KEY npm run deploy:contract
```

Never use a mainnet or personal wallet key in a script or frontend environment variable.

## Deploy the frontend

The frontend is static and can be hosted on GitHub Pages, Vercel, Netlify, or Cloudflare Pages.

GitHub Pages is preconfigured in `.github/workflows/pages.yml`:

1. Push this repository to GitHub.
2. In repository **Settings → Pages**, choose **GitHub Actions**.
3. In **Settings → Secrets and variables → Actions → Variables**, add `VITE_CONTRACT_ADDRESS`.
4. Run the workflow or push to `main`.

For Vercel/Netlify/Cloudflare Pages, use build command `npm run build`, output directory `dist`, and set `VITE_CONTRACT_ADDRESS`.

## Test

```bash
npm test
npm run build
python3 -m py_compile contracts/stepup_run_court.py
```

Manual end-to-end test after deployment:

1. Connect a wallet funded on Studionet.
2. Submit the prefilled plausible 5 km / 25:00 case.
3. Sign the wallet transaction and wait for the validator decision.
4. Confirm the case appears under **On-chain cases** with verdict, confidence, and reasoning.
5. Submit a second case with impossible evidence, e.g. 10 km in 600 seconds with vehicle-like route gaps, and confirm it is not automatically rewarded.

## Contract methods

- `submit_case(case_id, runner, distance_m, duration_sec, cadence_spm, avg_heart_rate, route_evidence, dispute_reason) -> str`
- `get_case(case_id) -> str` (JSON record, empty string if absent)
- `get_case_ids() -> DynArray[str]`
- `get_total_cases() -> u256`

## Demo video outline (45 seconds)

- 0–8s: “Step counters can be fooled. Rewards need judgment.”
- 8–20s: Enter a disputed run and route evidence.
- 20–35s: Sign in the wallet; show GenLayer validators deciding.
- 35–45s: Show the stored verdict, confidence, reasoning, and contract address.

## Disclaimer

Independent demo project. Not affiliated with StepUp or GenLayer. Verdicts are an adjudication aid and should not be the sole basis for real financial penalties without an appeal process.
