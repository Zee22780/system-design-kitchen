# Indexing & Retrieval

How the system finds the right content for a query: index structure, search method, and result refinement. Every RAG system needs this decision; agent systems need it only if they search a corpus rather than calling structured tools.

## Purpose

Decides how content is indexed and matched to queries — the component most responsible for answer quality in a RAG system, and the most common site of over-engineering. The signal you need this block: the system must ground responses in a corpus too large or too changeable to hardcode.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Does the corpus fit in the context window (now or with light filtering)? | Yes | Option 1 — stop here |
| What do queries look like? | Exact terms, IDs, names, jargon | Option 2 (keyword) |
| | Paraphrased, conceptual, cross-lingual | Option 3 (vector) |
| | Both kinds, unpredictable mix | Option 4 (hybrid) |
| What's the accuracy bar for retrieval misses? | Wrong answer is annoying | Options 2–3 |
| | Wrong answer is costly/harmful | Option 4 + rerank, and invest in [evals](evals.md) |
| Latency budget for the retrieval step? | Sub-100ms | Options 2–3 (skip rerankers) |
| | Seconds are fine | Rerank freely |
| How often does content change? | Rarely | Any option |
| | Continuously | Weight index-update cost heavily (see [ingestion-pipeline](ingestion-pipeline.md)) |
| Do queries contain people's names? | Yes | Test recall on the name forms your users actually have, not the ones the model was trained on |
| What are queries actually asking about? | Facts located *within* documents | Options 2–4 |
| | Relationships *across* documents, corpus-wide synthesis ("how do X and Y relate", "themes across everything") | Option 5 (graph) — after proving Options 2–4 fail on those queries |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **No index** — put the docs in context, filter by metadata if needed | Corpus fits in context; long-context models make this viable far longer than intuition suggests | Tokens per call; zero infrastructure | Trivial |
| 2 | **Keyword search** (BM25 / existing search infra) | Queries use the corpus's own vocabulary; exact-match matters; search infra already exists | Near-zero marginal | Low |
| 3 | **Vector search** (embeddings + ANN index) | Paraphrase/concept matching matters; vocabulary mismatch between queries and docs | Embedding + vector store; re-embed on model change | Medium |
| 4 | **Hybrid + rerank** (keyword ∥ vector → fused → reranker) | Mixed query types and a high accuracy bar; evals show single-method recall failing | Two indexes + rerank latency/cost per query | High |
| 5 | **Graph / structured index** (entities + relations extracted at ingest; retrieval traverses the graph or uses community summaries) | Queries are about relationships across documents or corpus-wide synthesis, and evals show chunk retrieval structurally failing on them | Highest: extraction pass over the whole corpus; re-extraction as content changes | High |

- Escalating 1→2→3 buys recall on a different *kind* of query each time — know which kind your users actually send before paying for it (see [query-processing](query-processing.md)).
- Option 4's reranker is often partial **scaffolding**: it compensates for weak first-stage recall and weak model tolerance of noisy context. Re-evaluate it when either improves.
- Option 5 is heavily over-adopted. Many "relational" queries are answered by hybrid retrieval plus a synthesis step, or by [query-processing](query-processing.md) decomposition. It also **composes with, not replaces**, options 2–4: keep chunk retrieval alongside the graph, and keep source chunks reachable from graph nodes.
- Retrieval quality problems are frequently chunking problems in disguise — check [chunking-strategy](chunking-strategy.md) before adding retrieval machinery.
- **Name recall is a distributional problem, not an edge case** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). Embeddings and tokenizers degrade on names outside their training distribution, and BM25 doesn't rescue you when the spelling varies. Test: transliteration variants (Muhammad/Mohammed/Mohamad, Xiao/Hsiao), family-name-first ordering, diacritics and their stripped forms, mononyms, multi-part and hyphenated surnames. Whose names break is not random — it tracks who the index was built for.

### Current picks

As of 2026-07:

- Option 2: BM25 via whatever exists (Postgres FTS, OpenSearch); don't stand up new infra for it.
- Option 3: managed vector store already in your stack (pgvector if on Postgres; Turbopuffer/Qdrant for scale); current-gen embedding models (e.g., voyage-3 family) — benchmark on your corpus, not leaderboards.
- Option 4: reciprocal rank fusion for merging; cross-encoder reranker (e.g., Cohere Rerank or an open cross-encoder) only after evals justify it.
- Option 5: LLM-based entity/relation extraction at ingest; property graph in infrastructure you already run (Postgres or Neo4j) or GraphRAG-style community summaries for corpus-wide synthesis — don't stand up a graph database for a first iteration.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Silent retrieval miss — the answer exists but wasn't retrieved, model answers anyway | Only via evals with known-answer queries; users see confident wrong answers | Retrieval recall evals; instruct grounded refusal ([generation-grounding](generation-grounding.md)) |
| Stale index after content changes | Answers cite outdated content | Freshness checks in [ingestion-pipeline](ingestion-pipeline.md); index-lag metric in [observability](observability.md) |
| Embedding model change invalidates the index | Recall drops after "upgrade" | Version the index with the model; re-embed as a deliberate migration |
| Top-k noise drowns the signal | Long, hedging, partially-wrong answers | Tune k with evals; rerank or threshold scores |
| Cost blowup from per-query rerank/embed calls | Bill, not behavior | Per-query cost budget in [cost-latency-models](cost-latency-models.md) |
| Graph extraction errors propagate into every answer that touches them | Confidently wrong claims about relationships; only caught by audit | Sample-audit extracted entities/relations; keep source chunks reachable from graph nodes so answers can cite originals |
| Recall collapses on a subset of names | Invisible in aggregate recall; shows up as *those* users concluding the system doesn't know them | Name-variant cases in the eval set, scored disaggregated ([evals](evals.md)); fall back to fuzzy/phonetic matching where exactness isn't required |

## Interfaces

- **Upstream:** expects chunks with metadata from [chunking-strategy](chunking-strategy.md); expects a clean query (possibly rewritten/decomposed) from [query-processing](query-processing.md)
- **Downstream:** provides ranked candidates with source references to [generation-grounding](generation-grounding.md)
- **Measured by:** retrieval recall/precision on a known-answer set in [evals](evals.md) — measured separately from end-to-end answer quality, so you know which stage failed
