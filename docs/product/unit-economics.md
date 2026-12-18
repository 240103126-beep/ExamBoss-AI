# Unit economics — model with explicit inputs
No revenue, CAC or gross-margin result has been measured. Historical 6/15 respondents spending on AI/learning does not set Learnly ARPU.

For N active users/month: LLM cost = N × generation_sessions × (input_tokens × input_price_per_M / 1e6 + output_tokens × output_price_per_M / 1e6). Add tutor sessions and translation cache misses. Cache existing generated decks rather than paying again for every practice answer.

COGS/user = variable_AI + other_API + variable_storage + fixed_infra/N. Gross margin = (ARPU − COGS/user)/ARPU. CAC payback months = CAC/(ARPU − COGS/user), defined only for positive contribution margin. At N=1K,10K,100K the fixed component is F/1000,F/10000,F/100000 respectively; prices, actual use, paying fraction and acquisition cost must be entered from receipts/analytics.

No standalone paid service is enabled. Free Gemini quota is a limit, not a scalable promise of zero marginal cost. The owner reports a paid HostLab VPS at 5,190 KZT/month and learnly.kz at 9,590 KZT/year. No merchant payment flow is enabled. The fixed paid baseline is approximately 5,989.17 KZT/month including annual domain amortization: 5.989, 0.599 and 0.060 KZT per modeled active user at 1K, 10K and 100K respectively. These allocations exclude AI, taxes, storage growth and unmeasured services; the current VPS has not been proved to sustain those tiers. Complete the model after selecting actual plans and measuring tokens/user; do not paste unverified prices as real unit economics.
