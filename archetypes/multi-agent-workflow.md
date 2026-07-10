# Multi-Agent Workflow

An orchestrator delegates to sub-agents with isolated contexts. The top of the ladder — and the rung most often reached for prematurely. Diagram: [multi-agent-workflow.html](../diagrams/multi-agent-workflow.html)

**Use this when** a single agent provably can't: subtasks overflow the context window even with compaction and externalized notes, or subtasks are genuinely parallel (independent research threads, fan-out over many items). Those are the only two honest justifications. "The task is complex" is not one — complexity is what [context-management](../blocks/context-management.md) opt 4 is for.

**Try this simpler thing first:** [single-agent-tools](single-agent-tools.md) or [agentic-rag](agentic-rag.md) with externalized context (notes files, scratchpads, structured state). The eval showing *that* failing on context or wall-clock grounds is the ticket up.

## Block manifest

Inherits [single-agent-tools](single-agent-tools.md); what changes:

| Block | Required? | Default for this archetype |
|---|---|---|
| [agent-orchestration](../blocks/agent-orchestration.md) | Fixed | Opt 4: orchestrator–worker; narrow, explicit task contracts per sub-agent; no free-form agent chatter |
| [context-management](../blocks/context-management.md) | Required | Opt 4 — context isolation is the point; orchestrator holds shared state, workers get task briefs |
| [tool-design](../blocks/tool-design.md) | Required | Per-agent tool scoping: workers get the minimum set for their subtask (least privilege per context) |
| [guardrails-safety](../blocks/guardrails-safety.md) | Required | Layer 1 per agent; a worker reading untrusted content gets no high-risk tools |
| [observability](../blocks/observability.md) | Required | Opt 2–3 with cross-agent trace stitching — the debugging tax doubles here; pay it up front |
| [evals](../blocks/evals.md) | Required | End-to-end task success **plus** coordination failures (dropped/duplicated work) as their own eval category |
| [cost-latency-models](../blocks/cost-latency-models.md) | Required | Cost multiplies per agent — budget at both orchestrator and worker level |
| [memory-state](../blocks/memory-state.md) | Required | Opt 3; the orchestrator's state store is the single source of truth for task decomposition |

## Data flow

**Task path:** trigger → orchestrator frames the task and decomposes → workers dispatched (parallel or sequential) with isolated contexts, scoped tools, and explicit contracts (input, expected output, budget) → workers execute their own bounded loops → results return to the orchestrator → orchestrator reconciles, detects conflicts, iterates or synthesizes → outcome + consolidated action log.

The orchestrator owns shared state and decomposition; workers never coordinate peer-to-peer.

## Common variations

| Variation | What changes |
|---|---|
| Parallel fan-out | Identical worker over N items (files, tickets, leads); cheapest multi-agent shape — closer to a workflow with agent-shaped steps |
| Research orchestration | Explorer workers with read-only tools; orchestrator synthesizes — the deep-research shape |
| Specialist workers | Different tool scopes per role (searcher, writer, reviewer); watch for incoherence between them |
| Reviewer pattern | A worker whose only job is checking another's output before the gate — cheaper than [guardrails-safety](../blocks/guardrails-safety.md) layer 3 at high volume |

**Scaffolding warning:** much of this archetype's historical justification (small windows, weak long-horizon coherence) erodes with each model generation. Re-run the "would a single agent do this now?" eval periodically — expect this archetype to be *descended from*, not just climbed to.

## Design-doc checklist

Everything in [single-agent-tools](single-agent-tools.md)'s checklist, plus:

1. The eval that proved a single agent insufficient (context or parallelism — name which)
2. Decomposition design: worker roles, task contracts, what the orchestrator holds
3. Per-worker tool scopes and budgets
4. Reconciliation: how conflicting or overlapping worker outputs get resolved
5. Coordination evals: dropped-work and duplicated-work detection
6. Cross-agent tracing design
7. Total-cost budget across all agents per task
