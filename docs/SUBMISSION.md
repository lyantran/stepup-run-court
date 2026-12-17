# Proposed GenLayer Projects submission — StepUp Run Court

**Project name:** StepUp Run Court

**One-liner:** A GenLayer Intelligent Contract court that judges disputed fitness-reward runs from pace, cadence, heart-rate, and route evidence, then stores a consensus reward / no-reward / manual-review verdict on-chain.

**GitHub:** https://github.com/lyantran/stepup-run-court

**Live demo:** https://lyantran.github.io/stepup-run-court/

**Contract:** 0xF3905BfDe34732e364E9Bd24b21DB2250D764970 (GenLayer Studionet)

**Video:** TODO_45S_VIDEO_URL

**Deploy transaction:** `0x13ff2b11312f8d867fa9c904600c6b2779af87ebe83af4653506ccd4cf2f7573`

**Verified sample case:** `demo-mxrnimzc` — `REWARD`, confidence 90, submit transaction `0xff2f28295cf49560b0226b75458fbc26353299e981ebddb0d4a94fae8edfa626`.

## Description

Fitness apps can count distance, but disputed rewards need context: Was the pace humanly plausible? Do cadence and heart rate agree? Are there GPS teleport gaps? Does the route evidence explain the anomaly?

StepUp Run Court turns that dispute into a GenLayer Intelligent Contract case. The contract first calculates deterministic pace and plausibility flags. An LLM leader then judges the complete evidence and returns a structured verdict with confidence and reasoning. Validators independently re-judge the same evidence; the verdict is accepted only when it matches and confidence is within 20 points. The final record is stored on-chain and displayed in the live frontend.

This is a working integration, not a mockup: the frontend connects an EIP-1193 wallet, estimates GenLayer transaction fees, writes `submit_case` through `genlayer-js`, waits for the validator decision, verifies successful execution, and reads decided cases back from contract storage.

## How to test

1. Open the live demo and connect a Studionet-funded wallet.
2. Submit the prefilled plausible 5 km / 25:00 run.
3. Sign the transaction and wait for consensus.
4. Verify the on-chain case shows verdict, confidence, and reasoning.
5. Try an impossible run (e.g. 10 km in 600 seconds) and verify the court does not automatically reward it.

## Why it needs GenLayer

The core decision is subjective and evidence-based, so a deterministic contract alone cannot settle it fairly. GenLayer's Equivalence Principle lets multiple validators independently judge the same real-world evidence and reach consensus before state changes.

## Safety

- Submitted evidence is treated as untrusted data in the prompt.
- The frontend never requests or stores private keys.
- `MANUAL_REVIEW` is available when evidence is incomplete or ambiguous.
- Independent demo; not affiliated with StepUp or GenLayer.
