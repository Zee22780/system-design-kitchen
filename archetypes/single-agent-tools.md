# Single Agent + Tools

The model *acts*, not just answers: it works toward a task outcome through tool calls — updating systems, drafting and sending, operating a workflow — inside bounds that code enforces. Diagram: [single-agent-tools.html](../diagrams/single-agent-tools.html)

**Use this when** the deliverable is a completed task whose path genuinely varies per input and can't be enumerated in advance. The autonomy ladder ([experience-adoption](../blocks/experience-adoption.md)) is the central design tension here — this archetype is where AI systems start touching the world.

**Try this simpler thing first:** a workflow ([agent-orchestration](../blocks/agent-orchestration.md) opt 2) — if you can write down the steps, write them in code and use LLM calls as steps. Most "agent" briefs are workflows wearing a costume.

## Block manifest

| Block | Required? | Default for this archetype |
|---|---|---|
| [agent-orchestration](../blocks/agent-orchestration.md) | Fixed | Opt 3 — loop with max-turns, token budget, allowlisted tools |
| [tool-design](../blocks/tool-design.md) | Required | **The core block.** Opt 1 (few, task-shaped); permission tier per tool |
| [experience-adoption](../blocks/experience-adoption.md) | Required | Start rung 2 (draft) or 3 (act with approval); climbing criteria written into the design doc |
| [guardrails-safety](../blocks/guardrails-safety.md) | Required | Layer 1 mandatory (never-events → code); layer 4 gates per the autonomy rung |
| [memory-state](../blocks/memory-state.md) | Required | Opt 3 (structured task state) — inspectable, crash-safe |
| [context-management](../blocks/context-management.md) | Required | Opt 2; opt 3 for long-horizon tasks |
| [delivery-surface](../blocks/delivery-surface.md) | Required | Wherever the work already lives; approval UX is first-class (watch the rubber-stamp detector) |
| [observability](../blocks/observability.md) | Required | Opt 2 (full decision traces) — non-negotiable for anything that acts |
| [evals](../blocks/evals.md) | Required | Opt 2: task success rate + never-event tests + cost/turns distributions |
| [cost-latency-models](../blocks/cost-latency-models.md) | Required | Cost-per-task budget vs. task value; usually async → batch-friendly |
| [generation-grounding](../blocks/generation-grounding.md) | Optional | Only if outputs cite a corpus |
| RAG blocks (ingestion/chunking/indexing) | Optional | Only if the agent searches a corpus — then they mount as a retrieval tool |

## Data flow

**Task path:** trigger (user request, event, schedule) → agent loop: [model reads task state → reasons → tool call → **gate check** (permission tier / approval rung) → execute → result appended → state updated] → repeat until done or budget → outcome + action log surfaced per the autonomy rung.

Every action passes the gate. The model proposes; code and (below rung 4) humans dispose.

## Common variations

| Variation | What changes |
|---|---|
| + Corpus search | RAG blocks mount as a search tool — this is "an agent that can also do RAG," not agentic-rag |
| Background/scheduled agent | Trigger is an event or cron; [delivery-surface](../blocks/delivery-surface.md) becomes notifications/digest with calm-tech surfacing rules |
| Long-horizon tasks | [memory-state](../blocks/memory-state.md) opt 3 carries state across sessions; [context-management](../blocks/context-management.md) opt 4 |
| High-stakes actions | Rung 3 hard gates + [guardrails-safety](../blocks/guardrails-safety.md) layer 3 screening before the gate |

**When to leave the archetype:** subtasks need isolated contexts or true parallelism, proven by context-limit evals — [multi-agent-workflow](multi-agent-workflow.md). Not because the task feels big.

## Design-doc checklist

1. Problem statement + success criteria; what "task done" means, mechanically
2. The never-events list, each mapped to a layer-1 enforcement mechanism
3. Tool inventory: contract, permission tier, idempotency story per tool
4. Autonomy starting rung + written climbing criteria
5. Loop budgets and stop conditions
6. Task-state schema and where it lives
7. Approval/audit surface; action legibility for users
8. Evals: task success set, never-event tests, injection scenarios if it reads untrusted content
9. Cost-per-task budget vs. task value
10. Scaffolding tags
