# Observability

When the system misbehaves, can you see why? Owed by every system that ships; depth scales with orchestration complexity — an un-traced agent is un-debuggable by construction.

## Purpose

Makes nondeterministic behavior inspectable: what the model saw, what it decided, what it cost, and how that's trending. Without this block, every bug report is "it did something weird" and every cost question is answered by the invoice.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Orchestration complexity? | Single calls / workflow | Option 1 may suffice |
| | Agent loops, multi-step | Option 2 is mandatory — you cannot debug what you can't replay |
| Who asks "why did it do that?" | Engineers | Options 1–2 |
| | Users and stakeholders too | Legibility surfaces from [experience-adoption](experience-adoption.md), built on the same traces |
| Sensitive data in prompts/outputs? | Yes | Logging policy first: scrubbing, retention, access ([guardrails-safety](guardrails-safety.md)) |
| Volume? | High | Sampling strategy — but never sample away failures |

## Options

*Cumulative — each rung builds on the last.*

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Structured call logs** — every LLM call: prompt, response, model, tokens, latency, caller | Table stakes for anything past a prototype | Storage; a logging wrapper | Trivial |
| 2 | **Traces** — the full request tree: retrieval results, tool calls and results, decisions, compactions | Any agent loop; any multi-stage pipeline | Instrumentation discipline | Low–medium |
| 3 | **Metrics & alerting** — cost/latency/quality distributions, error rates, index freshness, drift | Production; anything with a budget or an SLO | Dashboard/alert maintenance | Medium |
| 4 | **Transcript analytics** — clustering, failure mining, feedback correlation across sessions | Scale; feeding the [evals](evals.md) production loop | Tooling + analysis time | Medium–high |

- Log **what the model actually saw**, not what you think you sent — post-compaction, post-truncation. Most "model was dumb" mysteries are context you didn't know was missing.
- Alert on *distributions*, not averages: a rising P95 of turns-per-task is the runaway-loop early warning ([agent-orchestration](agent-orchestration.md)); averages hide it.
- Watch tails: sampling that keeps 1% of traffic but 100% of failures is right; uniform sampling is wrong.
- This block feeds three customers: engineers (debugging), the eval loop (real failures → eval set), and users (legibility). Design the trace once, serve all three.

### Current picks

As of 2026-07:

- Start: structured JSON logs + trace IDs through the pipeline in whatever logging stack exists.
- Graduate: an LLM-native tracing tool (Braintrust, LangSmith, or OTel GenAI conventions) when trace volume outgrows grep.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Bug report with no trace to replay | "It did something weird" and you can't reconstruct it | Option 2 before shipping any agent |
| Cost regression discovered on the bill | Finance asks first | Cost-per-task metric + anomaly alert ([cost-latency-models](cost-latency-models.md)) |
| Sensitive data in logs | Compliance finding in the observability stack itself | Scrub at the logging boundary; retention + access policy |
| Sampling hides the failure tail | Metrics look fine; users disagree | Keep all failures; sample only successes |
| Traces exist, nobody reads them | Same failure recurs for weeks | Standing transcript-review cadence ([evals](evals.md)) — observability is a practice, not a stack |

## Interfaces

- **Upstream:** instrumentation points in every block — calls, retrievals, tool executions, compactions, gate decisions
- **Downstream:** real failures feed the [evals](evals.md) set; traces power user-facing legibility in [experience-adoption](experience-adoption.md); anomalies enforce budgets from [cost-latency-models](cost-latency-models.md)
- **Measured by:** time-to-diagnose a production misbehavior — if reconstructing what happened takes hours, this block is under-built
