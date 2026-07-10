# Memory & State

What persists across turns and sessions, and where it lives. Owed by conversational and agentic systems; a single-shot pipeline can skip it entirely.

## Purpose

Decides what the system remembers — conversation history, task state, user preferences, learned facts — and which store is authoritative for each. The central discipline: memory is a cache, source systems are truth. Most memory bugs are the two getting confused.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Does anything need to survive the current session? | No | Option 1 — stop here |
| Do users expect "it remembers me"? | Yes, and they were promised it | Options 2–4 (and an expectation check in [experience-adoption](experience-adoption.md)) |
| Does the task itself span sessions? | Long-running work with durable state | Option 3 |
| Is the remembered fact's source of truth elsewhere? | Yes (CRM, calendar, DB) | Read it fresh via [tool-design](tool-design.md) — don't copy it into memory |
| Multi-user system? | Yes | Strict per-user isolation from day one; retrofit is a breach risk |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Stateless** — everything lives in the current conversation | Single-session tasks; the default | Zero | Trivial |
| 2 | **Conversation persistence** — transcripts or rolling summaries, reloadable | Users resume conversations; continuity is the product expectation | Storage + a summarization policy ([context-management](context-management.md)) | Low |
| 3 | **Structured task state** — a DB the agent reads/writes: task lists, statuses, entities | Long-running or multi-step work; state must survive crashes and be inspectable | Schema design; the agent mutates real state now — gates apply | Medium |
| 4 | **Long-term memory** — durable facts/preferences accumulated across sessions, recalled by relevance | Assistant-style products where personalization is core | Write policy, recall mechanism, staleness management, deletion story | High |

- Prefer structured state (option 3) over free-text memory wherever the shape is known: a status field can't drift the way a paragraph can.
- Option 4's hard parts are policy, not plumbing: *what* is worth writing, *when* a memory is stale, and how a user sees and deletes what's known about them (that last one is an [experience-adoption](experience-adoption.md) trust surface and possibly a legal requirement).
- Recalled memories are context, not commands: a stored preference shouldn't override what the user is saying right now.

### Current picks

As of 2026-07:

- Options 2–3: Postgres. It's already there, it's inspectable, and "agent state" rarely needs more.
- Option 4: file-based memory (markdown facts with metadata) recalled by relevance beats vector-store memory for inspectability at assistant scale; embeddings only when volume demands search.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Stale memory confidently reused | System asserts outdated facts; user corrects it repeatedly | Timestamps on memories; prefer live reads for anything with a source system |
| Memory diverges from source of truth | Memory says X, the CRM says Y | Memory is cache: store pointers, not copies, where truth lives elsewhere |
| Cross-user leakage | One user's facts surface for another — breach, not bug | Isolation enforced at the storage layer, not the prompt layer |
| Junk accumulation | Recall quality degrades as memory grows | Selective write policy; periodic pruning; relevance-gated recall |
| Users can't see or correct what's remembered | Trust erodes; "why does it think that?" | Visible, editable memory ([experience-adoption](experience-adoption.md)) |

## Interfaces

- **Upstream:** what's worth persisting is defined by the problem statement and user expectations from the intake ([design-questionnaire](../intake/design-questionnaire.md))
- **Downstream:** conversation state feeds [query-processing](query-processing.md) and [context-management](context-management.md); state mutations gated by [guardrails-safety](guardrails-safety.md); recall visible in [observability](observability.md) traces
- **Measured by:** memory precision (recalled facts still true and relevant) and continuity evals (does resuming a session actually work) in [evals](evals.md)
