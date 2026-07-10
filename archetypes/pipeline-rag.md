# Pipeline RAG

Code-driven retrieve → answer. Users ask questions; the system finds relevant content and generates a grounded response in a fixed, code-orchestrated flow. Diagram: [pipeline-rag.html](../diagrams/pipeline-rag.html)

**Use this when** questions are answerable from a corpus in one retrieval pass, the flow is predictable, and a human is usually waiting for the answer. The workhorse archetype — most "we need a RAG chatbot" briefs that survive problem framing land here.

**Try this simpler thing first:** no system at all — put the docs in context ([indexing-retrieval](../blocks/indexing-retrieval.md) option 1). Long-context models make this viable far past intuition. Build Pipeline RAG only when the corpus provably doesn't fit or costs too much to ship per-call.

**This archetype spans naive → advanced.** "Advanced RAG" (query rewriting, hybrid + rerank, multi-stage) is this same shape with block dials turned up — escalate blocks, don't switch archetypes.

## Block manifest

| Block | Required? | Default for this archetype |
|---|---|---|
| [ingestion-pipeline](../blocks/ingestion-pipeline.md) | Required | Opt 2 (scheduled batch); parse-quality audit before anything else |
| [chunking-strategy](../blocks/chunking-strategy.md) | Required | Opt 3 (structure-aware), parent expansion at generation |
| [indexing-retrieval](../blocks/indexing-retrieval.md) | Required | Opt 3 (vector) — or opt 2 if queries use corpus vocabulary |
| [query-processing](../blocks/query-processing.md) | Optional | Opt 1 (none); opt 2 the moment it's conversational |
| [generation-grounding](../blocks/generation-grounding.md) | Required | Opt 2 (citations) + opt 3 (tuned refusal) |
| [agent-orchestration](../blocks/agent-orchestration.md) | Fixed | Opt 2 (workflow) — this *is* the archetype; wanting opt 3 means you're leaving it |
| [memory-state](../blocks/memory-state.md) | Optional | Opt 1; opt 2 if multi-turn chat |
| [context-management](../blocks/context-management.md) | Optional | Opt 2 (cap retrieved context; window chat history) |
| [experience-adoption](../blocks/experience-adoption.md) | Required | Rung 1 (suggest) — answers with citations *are* suggestions |
| [delivery-surface](../blocks/delivery-surface.md) | Required | Opt 1 (existing tools) |
| [evals](../blocks/evals.md) | Required | Opt 2 + retrieval recall measured separately from answer quality |
| [guardrails-safety](../blocks/guardrails-safety.md) | Required | Layer 1 ACL filtering in retrieval; layer 2 if user-facing |
| [observability](../blocks/observability.md) | Required | Opt 1 + retrieval results logged per query |
| [cost-latency-models](../blocks/cost-latency-models.md) | Required | Opt 3 (prompt caching); one model until evals argue otherwise |
| [tool-design](../blocks/tool-design.md) | N/A | No tools in this shape |

## Data flow

**Ingestion path (async):** sources → parse/OCR → normalize + ACLs → chunk → embed/index. Runs on the sync cadence; owns freshness.

**Query path (sync):** user query → (optional processing) → retrieve top-k → assemble grounded prompt with parent context → generate with citations → validate citations in code → answer. One model call in the hot path at default settings — keep it that way until evals force otherwise.

## Common variations

| Variation | What changes (block decision, not archetype) |
|---|---|
| Advanced RAG | [indexing-retrieval](../blocks/indexing-retrieval.md) → opt 4 (hybrid + rerank); [query-processing](../blocks/query-processing.md) → opt 2–3 |
| Graph RAG | [indexing-retrieval](../blocks/indexing-retrieval.md) → opt 5, composed with chunk retrieval |
| Conversational | [memory-state](../blocks/memory-state.md) → opt 2; [query-processing](../blocks/query-processing.md) → opt 2 (reference resolution) |
| Multi-corpus | [query-processing](../blocks/query-processing.md) → opt 3 (routing) with fall-through |
| High-stakes answers | [generation-grounding](../blocks/generation-grounding.md) → opt 4 (verification pass) |
| User-authored corpus (CMS / git-maintained markdown) | [ingestion-pipeline](../blocks/ingestion-pipeline.md) → publish-state filtering, editorial gates, and the content-gap feedback loop; authors join the stakeholder map |

**When to leave the archetype:** retrieval evals show queries needing *iterative* search — what to search next depends on what was just found. That's [agentic-rag](agentic-rag.md), and the eval showing this failure is the ticket up.

## Design-doc checklist

1. Problem statement + success criteria (from the Rule Zero gate)
2. Corpus: sources, formats, size, freshness SLO, ACL model
3. Block choices with rationale (the manifest above, with your deviations)
4. Retrieval eval set: known-answer + unanswerable cases, before launch
5. Failure modes and detection (min: silent retrieval miss, parse garbage, stale index)
6. Cost-per-query and latency budgets
7. Surface + trust artifacts (where answers appear, how citations render)
8. Scaffolding tags: which components exist because of current model limits
