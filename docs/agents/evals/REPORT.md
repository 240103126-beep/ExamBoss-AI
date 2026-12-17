# Source-grounding evaluation
Issue #2. Deterministic fixture test was authored before the source-span validation fix; the initial test failed on acceptance of a fabricated source quote. `scripts/test-grounding.mjs` now checks rejection and exact source-span preservation. This is a validator regression test, not a broad model benchmark.

`live-generation.json` records one real Gemini request using an invented five-fact computing lecture: 5 questions, 5 valid source quotes, 6031 ms and 732 provider-reported tokens. Manual inspection found all five keyed answers consistent with the supplied facts. The sample is tiny, has no statistical generalization and is not an independent held-out accuracy study. Billing USD is unknown; tokens are not converted to a fabricated price. No real user's lecture was sent.

Remaining evaluation: preregister a larger held-out multilingual dataset, blinded teacher review, ambiguous-source rejection, prompt injection and cost/latency distributions before claiming general accuracy.
