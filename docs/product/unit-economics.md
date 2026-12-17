# Unit economics — model with explicit inputs
No revenue, CAC or gross-margin result has been measured. Historical 6/15 respondents spending on AI/learning does not set Learnly ARPU.

For N active users/month: LLM cost = N × generation_sessions × (input_tokens × input_price_per_M / 1e6 + output_tokens × output_price_per_M / 1e6). Add tutor sessions and translation cache misses. Cache existing generated decks rather than paying again for every practice answer.

COGS/user = variable_AI + other_API + variable_storage + fixed_infra/N. Gross margin = (ARPU − COGS/user)/ARPU. CAC payback months = CAC/(ARPU − COGS/user), defined only for positive contribution margin. At N=1K,10K,100K the fixed component is F/1000,F/10000,F/100000 respectively; prices, actual use, paying fraction and acquisition cost must be entered from receipts/analytics.

No standalone paid service is enabled. Free Gemini quota is a limit, not a scalable promise of zero marginal cost. The owner currently has no merchant account, domain or server. Complete the model after selecting actual plans and measuring tokens/user; do not paste unverified prices as real unit economics.
