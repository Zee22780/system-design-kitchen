# Query Processing

Whether the user's query needs work before retrieval: rewriting, routing, or decomposition. Owed by RAG systems; in agentic systems the model does this in-loop, so the block mostly dissolves into [agent-orchestration](agent-orchestration.md).

## Purpose

Closes the gap between what users type and what the index can match. The signal you need this block: retrieval evals fail on queries whose answers exist and are well-chunked — the query itself is the weak link.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Do queries arrive self-contained? | Yes (search box, API) | Option 1 |
| | Conversational — "what about the second one?" | Option 2 (at minimum, reference resolution) |
| Is there more than one place to look? | One corpus | Options 1–2 |
| | Multiple corpora/indexes/paths | Option 3 |
| Do users ask multi-hop questions? | Rarely | Don't build for the exception |
| | Routinely ("compare X across Y and Z") | Option 4 — or reconsider [agentic RAG](agent-orchestration.md) |
| How do your users actually write? | One register, close to the corpus's | Options 1–2 |
| | Dialects, world Englishes, code-switching, non-native phrasing | Option 2 — but eval the rewrite for meaning drift before trusting it |
| Hot-path latency budget? | Tight | Every option here adds an LLM call before retrieval even starts — count it |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **None** — raw query straight to retrieval | Self-contained queries; the default until evals prove otherwise | Zero | Trivial |
| 2 | **Rewriting** — resolve conversational references, normalize, expand terms | Multi-turn chat over a corpus; vocabulary mismatch evals fail | One fast-model call per query | Low |
| 3 | **Routing** — classify to the right index, corpus, or handling path | Genuinely distinct sources or query types (support vs. sales; docs vs. tickets) | One fast-model call; a misroute failure mode you now own | Low–medium |
| 4 | **Decomposition** — break multi-hop questions into sub-queries, retrieve per sub-query, synthesize | Multi-hop is routine and single-shot retrieval provably fails | Multiple retrievals + a synthesis pass per query | Medium–high |

- Option 2 is the one most chat-over-corpus systems actually need; options 3–4 are frequently over-built.
- Option 4 is the boundary case with agentic RAG: fixed decomposition-in-code is this block; the model deciding what to search next is [agent-orchestration](agent-orchestration.md) option 3. If sub-queries depend on earlier results, you've crossed the line — go agentic rather than simulating it.
- Rewrites must be observable: log original + rewritten query, or you can't debug "it answered a different question."
- **This block is where language variety gets normalized — or erased** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). Standard American English written by a native speaker is not the neutral case, it's one case. Rewriting is genuinely the right tool for vocabulary mismatch, but it is one step away from "correcting" a dialect into a query that retrieves *worse* while looking cleaner in the logs. Eval option 2 separately on dialect, code-switched, and non-native queries: does the rewrite improve recall for those users, or just make them sound like the team that built it?

### Current picks

As of 2026-07:

- Options 2–3: the smallest current fast model (Haiku-tier) with structured output; a routing prompt with explicit fallback-to-default when confidence is low.
- Option 4: prefer escalating to agentic RAG over hand-rolled decomposition unless latency budget forbids the loop.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Rewrite changes the question's meaning | User gets an answer to a question they didn't ask; visible only in transcripts with original query logged | Log both; eval rewrites against human judgment; keep rewrites conservative |
| Silent misroute | Right answer exists in the corpus the router skipped | Route-confidence threshold with fall-through to broad retrieval; per-route recall evals |
| Latency stack-up | P95 creeps as each "quick" pre-step adds a call | Latency budget per stage in [cost-latency-models](cost-latency-models.md); parallelize where possible |
| Processing built for queries users never send | Complexity with no eval delta | Build from real query logs, not imagined ones |
| Rewrite flattens dialect and loses the question | Recall fine in aggregate, worse for one group; those users rephrase repeatedly or leave | Slice rewrite evals by language variety ([evals](evals.md)); keep rewrites conservative; always retrieve on the original as a fallback |

## Interfaces

- **Upstream:** raw user queries plus conversation state from [memory-state](memory-state.md)
- **Downstream:** provides clean, routed queries to [indexing-retrieval](indexing-retrieval.md)
- **Measured by:** end-to-end retrieval recall with and without each stage in [evals](evals.md) — every stage must pay for itself
