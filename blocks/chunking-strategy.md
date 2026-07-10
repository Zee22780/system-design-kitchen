# Chunking Strategy

What unit of content is retrievable. Owed by every system that indexes a corpus ([indexing-retrieval](indexing-retrieval.md) options 2+); skip it if the corpus ships whole into context.

## Purpose

Decides how documents are split into the units that get embedded, matched, and handed to the model. Chunking sets the ceiling on retrieval quality — a perfect retriever can't return an answer that was split across two chunks or stripped of the context that made it meaningful.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| How long are the documents? | Shorter than a sensible chunk (tickets, FAQs) | Option 1 — don't split at all |
| | Long, structured (manuals, wikis) | Option 3 |
| Do documents have usable structure? | Clean headings/sections | Option 3 |
| | Wall of text, OCR output | Option 2, then invest in [ingestion-pipeline](ingestion-pipeline.md) parsing instead |
| Do answers depend on surrounding context? | Chunks make sense standalone | Options 1–3 |
| | "It/this/the above" everywhere; tables ref'd by prose | Option 4 |
| Same unit for retrieval and generation? | — | Decouple when in doubt: retrieve small (precise matching), hand the model the parent section (full context) |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Whole documents** — no splitting | Docs are already chunk-sized | None | Trivial |
| 2 | **Fixed-size with overlap** — N tokens, sliding window | Unstructured text; a defensible default to eval against | None | Trivial |
| 3 | **Structure-aware** — split on headings/sections, respect semantic boundaries | Docs have real structure (most curated corpora do) | Parser must preserve structure (see [ingestion-pipeline](ingestion-pipeline.md)) | Low |
| 4 | **Enriched chunks** — prepend document/section context, summaries, or generated chunk headers | Evals show retrieved chunks are right-but-incomprehensible out of context | An LLM pass over the corpus at index time; re-run on re-chunking | Medium |

- Chunk size trades precision against context: small chunks match precisely but arrive naked; big chunks dilute their own embedding. Tune with retrieval evals, not intuition.
- Tables, code blocks, and figures should never be split mid-unit — this is a parser contract, negotiated with [ingestion-pipeline](ingestion-pipeline.md).
- Re-chunking means re-indexing. Version the chunking config with the index.

### Current picks

As of 2026-07:

- Default: structure-aware splitting on markdown headings, ~500–1500 token target, parent-section expansion at generation time.
- Option 4: contextual chunk headers (generate a "this chunk is from X, about Y" preamble per chunk — Anthropic's contextual-retrieval pattern) when evals justify the index-time LLM cost.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Answer split across a chunk boundary | Known-answer evals fail despite the content existing | Overlap; structure-aware splits; retrieve-small-expand-to-parent |
| Chunk retrieved but incomprehensible without its context | Model hedges or misreads right-answer chunks; visible in transcripts | Option 4 enrichment; parent expansion |
| Oversized chunks dilute embeddings | Recall degrades on specific queries; near-duplicate top-k | Smaller retrieval unit, decoupled from generation unit |
| Chunking config drifts from what the index was built with | Subtle recall regressions after "harmless" config changes | Version chunking config with the index; re-chunk = deliberate migration |

## Interfaces

- **Upstream:** expects normalized, structure-preserving documents with metadata from [ingestion-pipeline](ingestion-pipeline.md)
- **Downstream:** provides chunks (with source refs, ACLs, and parent pointers) to [indexing-retrieval](indexing-retrieval.md); parent expansion consumed by [generation-grounding](generation-grounding.md)
- **Measured by:** retrieval recall on known-answer sets in [evals](evals.md) — chunking changes are evaluated exactly like retrieval changes
