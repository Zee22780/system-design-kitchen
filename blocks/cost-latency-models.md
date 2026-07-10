# Cost, Latency & Model Selection

Which model, at what cost per task, at what speed. Owed by every system — token economics shape AI architecture the way compute rarely shapes normal systems, so this is a design input, not an optimization afterthought.

## Purpose

Sets the economic envelope: cost-per-task budget, latency budget per interaction class, and which model runs where. Also guards against the two symmetric errors: ignoring cost until the invoice, and burning weeks optimizing a system whose task value dwarfs its model spend.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Is the interaction synchronous? | A human is waiting | Latency budget per stage; watch serial pre-steps stack up |
| | Background/async (the calm-tech default) | Latency barely matters — Option 4 batch pricing |
| Value per task vs. cost per task? | Value ≫ cost (most agent work) | Option 1; don't optimize yet |
| | Margin-sensitive at volume | Options 2–4 |
| Do steps differ in difficulty? | Uniformly hard | One model |
| | A few hard steps among many easy ones | Option 2 tiering |
| Is context re-sent every turn? | Yes (chat, agent loops) | Option 3 caching is the highest-leverage move available |

## Options

*Mostly composable; the ladder is the order in which to reach for them.*

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **One frontier model everywhere** | The default start: prove value with the best model, optimize later against a working baseline | Highest per-token, lowest engineering | Trivial |
| 2 | **Tiered routing** — small model for easy steps (extraction, routing, screening), frontier for hard ones | Evals show the small model matching frontier on specific steps | Per-tier eval maintenance; a quality cliff to monitor | Medium |
| 3 | **Caching** — prompt caching (stable prefixes), response caching for repeated queries | Any loop or chat re-sending context; FAQ-shaped traffic | Near-free; requires cache-friendly context layout ([context-management](context-management.md)) | Low |
| 4 | **Batch & async** — batch APIs and background queues for non-interactive work | Ingestion enrichment, bulk evals, overnight jobs — typically ~50% off | Job orchestration | Low–medium |

- **Budget per task, not per token**: "a resolved ticket may cost $0.40" is designable; a token number is trivia. Derive it from task value in the problem statement.
- Cheap-model steps in agent loops have a hidden multiplier: a small model that's wrong more often triggers retries and extra turns that can cost more than the frontier model would have.
- Option 2 is often **scaffolding**: it encodes today's price/capability gaps, which shift every few months. Re-run the tiering evals when models update; expect to delete tiers.
- Latency shaping beats latency reduction for humans waiting: streaming and progressive disclosure change perceived speed more than model swaps.

### Current picks

As of 2026-07:

- Frontier tier for reasoning/generation quality; small-fast tier (Haiku-class) for routing, extraction, and screening — always benchmarked on *your* evals, never chosen from leaderboards.
- Prompt caching on by default for any multi-turn system; batch API for everything without a human waiting.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Cost blowup from loops or growing contexts | The invoice, weeks late | Cost-per-task metric + anomaly alerts in [observability](observability.md); hard budgets in [agent-orchestration](agent-orchestration.md) |
| Small-model quality cliff in production | Tier-2 steps quietly degrade downstream results | Per-tier evals; conservative fallback-to-frontier on low confidence |
| Latency stacked from serial stages | P95 unacceptable though every stage is "fast" | End-to-end latency budget allocated per stage; parallelize; cut stages |
| Premature optimization | Weeks of routing work saving dollars a day | Value-per-task vs. cost-per-task check before any optimization work |
| Cache-hostile context layout | Cache hit rate near zero despite caching "on" | Stable prefixes, append-only history ([context-management](context-management.md)) |

## Interfaces

- **Upstream:** latency and cost budgets from the intake ([design-questionnaire](../intake/design-questionnaire.md)); interaction class (sync/async) from [experience-adoption](experience-adoption.md)
- **Downstream:** model choices bound every block that makes an LLM call; budgets enforced via [observability](observability.md) alerts and [agent-orchestration](agent-orchestration.md) caps
- **Measured by:** cost-per-task and latency distributions in [observability](observability.md), tracked against the budget the design doc committed to
