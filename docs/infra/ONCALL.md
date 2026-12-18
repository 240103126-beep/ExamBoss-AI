# Read-only on-call responder
`node --env-file=.env.local scripts/oncall/cli.mjs < alert.json` accepts an Alertmanager-shaped payload. Only known alert names, severity and firing/resolved status enter the model. Raw labels, contact details, annotations and arbitrary instruction text are discarded. No tools, shell, cluster credentials or production mutation API are exposed. One request, 700 output tokens and an eight-second deadline; provider failure returns a deterministic runbook fallback.

`node scripts/test-oncall.mjs` checks redaction, safe input, model response parsing and 503 fallback. This is not a phone alert receipt, live diagnosis or chaos drill. This paragraph describes the initial local responder. Subsequent HostLab webhook, queue and phone configuration was exercised in a controlled live drill; see [current on-call runbook](oncall-runbook.md) and [drill record](evidence/phone-alert-drill.json). It was not a real production outage. Avoid automatically sending arbitrary AI output as an executable instruction.

`infra/observability/grafana-dashboard.json` is an importable RED/USE dashboard template. Container metrics require kubelet/cAdvisor and kube-state-metrics. It is not a screenshot of live telemetry. Verify collector metric names on the selected deployment before enabling alert thresholds.

`evidence/oncall-synthetic.json` records one actual provider diagnostic for an invented latency alert. It contains no live incident evidence, and the result must not be presented as a production phone drill.
