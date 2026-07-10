# Agent Orchestration

Who decides what happens next: your code or the model. This is the nondeterminism boundary from [PRINCIPLES.md](../PRINCIPLES.md) made concrete — every system with more than one LLM call owes this decision, made deliberately.

## Purpose

Determines the control-flow architecture: fixed code paths, code-orchestrated LLM steps, a model-driven loop, or multiple coordinated loops. The single highest-leverage decision in an agent system — it sets the ceiling on predictability, cost, debuggability, and how much [guardrails-safety](guardrails-safety.md) and [evals](evals.md) work you're signing up for.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Can you enumerate the steps to a good outcome in advance? | Yes, always the same steps | Options 1–2 |
| | Steps vary per input, but you can't say how | Option 3 |
| What's the blast radius of a wrong action? | Read-only / suggestions | Higher autonomy is affordable |
| | Writes, money, external comms | Options 1–2, or Option 3 gated hard by the autonomy ladder in [experience-adoption](experience-adoption.md) |
| Error tolerance per step? | Errors compound (long chains) | Options 1–2 — determinism contains compounding |
| | Each step independently verifiable | Option 3 viable |
| Latency/cost budget? | Tight, predictable | Options 1–2 (bounded calls) |
| | Elastic, value justifies spend | Options 3–4 |
| Do subtasks genuinely need isolated context or parallelism? | No | **Not** Option 4 — this is the only honest justification for it |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Single call** — one prompt, structured output, no orchestration | The task is one transformation (classify, extract, draft, summarize) | One call | Trivial |
| 2 | **Workflow** — code decides the flow; LLM calls as steps (chain, router, parallel fan-out) | Steps are enumerable in advance; predictability and debuggability matter | Bounded, known calls | Low–medium |
| 3 | **Single agent loop** — model decides next action from tool results, code enforces stop conditions | The path genuinely varies per input and can't be enumerated; steps are verifiable | Unbounded without limits — budget explicitly | Medium–high |
| 4 | **Multi-agent** — orchestrator delegates to sub-agents with isolated contexts | Only when subtasks need context isolation or true parallelism, proven by Option 3 hitting context limits | Multiplied calls + coordination overhead | High |

- The ladder is the point: most systems billed as "agents" should be Option 2. Escalate only when an eval shows the workflow failing on real inputs — not because the brief said "agent."
- Within Option 3, code still owns the boundary: stop conditions, budgets, and tool permissions are deterministic even though step choice isn't.
- Much of Option 4's historical justification (small context windows, weak long-horizon coherence) is **scaffolding** — re-check it against current models before paying the coordination tax.

### Current picks

As of 2026-07:

- Options 1–2: direct API calls with structured outputs; plain code for control flow — resist frameworks that blur where the boundary sits.
- Option 3: Claude Agent SDK or a hand-rolled loop (~100 lines) with explicit max-turns, token budget, and an allowlisted tool set.
- Option 4: orchestrator–worker via subagents with per-agent tool scoping; avoid free-form agent-to-agent chatter.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Runaway loop — agent retries/wanders without converging | Cost and latency spikes; transcripts show repetition | Hard max-turns + token budget in code; convergence checks |
| Compounding errors in long chains | End output wrong though each step looked plausible | Per-step validation in code; prefer Option 2 for long sequences |
| Wrong tool call with real-world side effects | Incident, not metric | Tool permissions + approval gates per the autonomy ladder ([experience-adoption](experience-adoption.md), [guardrails-safety](guardrails-safety.md)) |
| Context bloat degrades late-loop decisions | Quality drops as transcripts grow | [context-management](context-management.md): compaction, structured state over raw history |
| Un-debuggable failures — can't tell which decision went wrong | Every bug report is "it did something weird" | Full decision traces in [observability](observability.md); this pain is the tax of Options 3–4 |
| Multi-agent incoherence — sub-agents work from divergent assumptions | Outputs conflict; duplicated or dropped work | Orchestrator owns shared state; narrow, explicit task contracts per sub-agent |

## Interfaces

- **Upstream:** expects task definition and autonomy level from the intake ([design-questionnaire](../intake/design-questionnaire.md)); expects tool contracts from [tool-design](tool-design.md)
- **Downstream:** drives [memory-state](memory-state.md) and [context-management](context-management.md); every action gated by [guardrails-safety](guardrails-safety.md); surfacing/interruption behavior owed to [experience-adoption](experience-adoption.md)
- **Measured by:** end-to-end task success rate, plus cost-per-task and turns-per-task distributions in [evals](evals.md) — a rising tail in turns-per-task is the early warning
