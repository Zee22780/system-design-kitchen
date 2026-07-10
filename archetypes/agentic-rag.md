# Agentic RAG

The model steers its own searching: retrieval becomes a tool inside a loop, and the model decides what to search next based on what it just found. Diagram: [agentic-rag.html](../diagrams/agentic-rag.html)

**Use this when** answering genuinely requires iterative search — multi-hop questions, ambiguous asks needing exploration, research-shaped work — and pipeline evals prove single-pass retrieval fails on them. The distinguishing test: *does the next search depend on the previous result?* If sub-queries are knowable up front, that's [query-processing](../blocks/query-processing.md) decomposition inside [pipeline-rag](pipeline-rag.md).

**Try this simpler thing first:** [pipeline-rag](pipeline-rag.md) with its dials up (hybrid + rerank, query decomposition). Most "our RAG needs to be smarter" problems are retrieval-quality problems, not orchestration problems.

## Block manifest

Inherits the pipeline-rag manifest; what changes:

| Block | Required? | Default for this archetype |
|---|---|---|
| [agent-orchestration](../blocks/agent-orchestration.md) | Fixed | Opt 3 (single agent loop) with hard max-turns and token budget |
| [tool-design](../blocks/tool-design.md) | Required | Search/fetch tools with bounded result sizes; descriptions that teach search strategy |
| [query-processing](../blocks/query-processing.md) | Dissolved | The loop does rewriting/decomposition itself — delete the pre-processing machinery |
| [context-management](../blocks/context-management.md) | Required | Opt 2 minimum (search results bloat fast); opt 3 for long investigations |
| [generation-grounding](../blocks/generation-grounding.md) | Required | Citations must survive the loop — track which claim came from which search |
| [evals](../blocks/evals.md) | Required | Opt 2–3: answer quality **plus** cost/turns-per-question distributions |
| [cost-latency-models](../blocks/cost-latency-models.md) | Required | Per-question cost budget — the loop makes cost per query unbounded by default |
| [observability](../blocks/observability.md) | Required | Opt 2 (full traces) — un-traced loops are un-debuggable |
| [delivery-surface](../blocks/delivery-surface.md) | Required | Streaming progress ("searching X…") — silent multi-second loops feel broken |

## Data flow

**Query path:** question → agent loop: [model reasons → search tool call → results appended → repeat until the model judges it has enough or code hits the budget] → grounded synthesis with citations → answer. Ingestion path unchanged from pipeline-rag.

Code still owns the boundary: stop conditions, budgets, and tool scope are deterministic even though search strategy isn't.

## Common variations

| Variation | What changes |
|---|---|
| Hybrid fast/slow path | Router sends easy queries down a pipeline-rag path; the loop only runs for hard ones — most cost-effective shape at scale |
| Graph-augmented | [indexing-retrieval](../blocks/indexing-retrieval.md) opt 5 as an additional tool (graph traversal + chunk search) |
| Deep research | Longer budgets, [context-management](../blocks/context-management.md) opt 4 (notes file), structured report output |
| Multi-source | Tools per source (corpus, web, DB) — tool descriptions carry the "which source when" strategy |

**When to leave the archetype:** investigations blow the context window even with compaction, or genuinely parallel research threads emerge → [multi-agent-workflow](multi-agent-workflow.md), with that eval as the ticket.

## Design-doc checklist

Everything in [pipeline-rag](pipeline-rag.md)'s checklist, plus:

1. The eval that proved single-pass retrieval insufficient (the ticket for being here)
2. Loop budgets: max turns, token ceiling, per-question cost cap
3. Tool contracts: search/fetch tools, result size caps, strategy guidance in descriptions
4. Turns-per-question distribution target and its alert threshold
5. Progress surfacing: what the user sees while the loop runs
