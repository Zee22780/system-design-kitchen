# Guardrails & Safety

What must never happen, and what enforces that. Owed by every system; the depth scales with autonomy and blast radius. The governing rule: **the model is never the last line of defense** for a never-event.

## Purpose

Enumerates the never-events (actions or outputs that must not occur regardless of what the model decides) and assigns each an enforcement mechanism. Options here **layer** rather than substitute — but the deterministic layer is mandatory and comes first.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| What are the never-events? | Not yet written down | Start there — everything else is derived from this list |
| Does the system read untrusted content? | Retrieved docs, web pages, inbound email | Prompt injection is live: those sources can steer the model — treat model outputs after untrusted input as untrusted too |
| Can the model take actions? | Read-only answers | Output-side concerns (2) dominate |
| | Tools with side effects | Action-side enforcement (1, 4) dominates |
| Handling regulated or personal data? | Yes | Layer 2 scrubbing + logging rules in [observability](observability.md) |
| Autonomy rung ([experience-adoption](experience-adoption.md))? | High | Every rung up demands more of layers 1 and 3 |

## Options

*Layers, not alternatives. Layer 1 is mandatory for anything that acts.*

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Deterministic constraints** — tool allowlists, permission scopes, schema validation, spend/rate caps, ACL filtering in retrieval | Always, for every never-event that code can express | Engineering, once | Low |
| 2 | **Input/output filtering** — injection heuristics, PII scrubbing, content moderation on the way in and out | Untrusted inputs; user-facing outputs; personal data | Per-call latency; false-positive tuning | Low–medium |
| 3 | **Model-based checking** — a screening model reviews risky actions or outputs before release | Judgment calls code can't express ("is this reply appropriate to send?") | A model call on the hot path | Medium |
| 4 | **Human approval gates** — a person signs off on gated actions | Irreversible/high-blast-radius actions below autonomy rung 4 | Human latency; gate fatigue | Medium |

- **Prompt injection deserves specific design, not vibes**: any RAG or browsing system feeds the model attacker-writable text. Mitigations are architectural — least-privilege tools per context, no high-risk actions in the same loop that reads untrusted content, treat "the model decided to" as untrusted after untrusted input. Layer 2 heuristics catch the lazy attacks only.
- ACL enforcement belongs in **retrieval** (filter before the model sees it), never in the prompt ("don't reveal X" is not access control).
- Guardrails have an adoption cost: a system that refuses constantly or gates everything dies of uselessness ([experience-adoption](experience-adoption.md)). Tune both error directions with [evals](evals.md).
- **False refusals are not evenly distributed** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). Content classifiers over-flag AAVE and reclaimed language — a well-documented disparity that arrives inside layer 2 by default, since you inherit whatever the provider's moderation endpoint learned. Left unmeasured, it ships as the system refusing some users more than others, and they experience it as being treated as a threat. Measure false-refusal rate **by slice**, not just in aggregate; a gap between slices is a defect with an owner.

### Current picks

As of 2026-07:

- Layer 1: permission scoping in the agent harness/tool layer; spend caps at the API-key level as the backstop.
- Layer 2: provider moderation endpoints + regex/NER PII scrubbing on logs; injection heuristics as telemetry (alert, don't rely).
- Layer 3: a fast-model screen with a written policy rubric, only on actions evals showed to need it.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Injection via retrieved/browsed content steers a tool call | Action traces show intent originating from document text | Least-privilege loops; layer 1 caps limit damage; injection-scenario cases in [evals](evals.md) |
| Never-event enforced only by prompt | Works until it doesn't; found in an incident | Every never-event maps to a layer 1/4 mechanism — audit the list |
| PII leaks into logs or the index | Compliance finding | Scrub at ingestion and logging boundaries; retention policy |
| Over-tight guardrails kill usefulness | Refusal complaints; usage decay | Measure false-refusal rate alongside false-allow rate |
| Refusals concentrated on one group | Aggregate false-refusal rate looks acceptable; those users churn quietly and rarely file the complaint | Disaggregated false-refusal scoring ([evals](evals.md)); audit inherited moderation endpoints rather than trusting them as neutral |
| Guardrail silently broken by a refactor | Nothing — until an incident | Never-event test cases in the regression suite |

## Interfaces

- **Upstream:** never-events derived from the problem statement and compliance answers in the intake ([design-questionnaire](../intake/design-questionnaire.md)); ACL metadata from [ingestion-pipeline](ingestion-pipeline.md)
- **Downstream:** permission scopes bind [tool-design](tool-design.md) and [agent-orchestration](agent-orchestration.md); approval gates implement the autonomy ladder from [experience-adoption](experience-adoption.md); incidents and near-misses surface via [observability](observability.md)
- **Measured by:** never-event tests (must be zero), injection-scenario suites, and the false-refusal/false-allow balance in [evals](evals.md)
