# Ingestion Pipeline

How content gets into the system and how it stays fresh: source connectors, parsing, and sync. Every RAG system owes this decision; it's also where answer quality is silently won or lost before retrieval ever runs.

## Purpose

Turns source content (wikis, drives, databases, PDFs) into clean, attributed text the rest of the pipeline can use, and keeps it current as sources change. The signal you need this block: the corpus lives somewhere else and changes without you.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| How does content change? | Rarely / never | Option 1 |
| | On a rhythm, staleness tolerable for hours–days | Option 2 |
| | Continuously, and freshness is part of correctness | Option 3 |
| What formats are the sources? | Clean text / markdown / HTML | Light parsing — spend elsewhere |
| | PDFs with layout, tables, forms | Structure-aware parsing; budget real effort here |
| | Scanned documents / images | OCR or vision-model parsing; treat parse quality as a project risk |
| Do documents carry access controls? | Yes, per-user/group | Carry ACL metadata through the whole pipeline — retrofit is painful |
| Who produces the content? | Third parties / static sources | Standard connectors |
| | Your own users (CMS, git-maintained markdown) | Authors are part of the system: editorial gates, publish-state filtering, and a content-gap feedback loop (see notes) |
| Corpus size? | Thousands of docs | Anything works |
| | Millions | Incremental processing and parse-cost budgeting |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **One-time load** — script it, run it, done | Static or rarely-changing corpus | Hours of scripting | Trivial |
| 2 | **Scheduled batch re-sync** — cron re-crawls sources, re-processes changed docs | Sources change on a rhythm; hours of staleness acceptable | A scheduler + change detection (hashes, modified-dates) | Low |
| 3 | **Event-driven sync** — source webhooks/change feeds drive delta indexing | Freshness is part of correctness (policies, prices, tickets) | Per-source integration work; failure handling | Medium–high |

- **Parsing is its own ladder inside every option**, and it's where quality lives: native text extraction → structure-aware parsing (layout, tables, headings) → OCR for scanned content → vision-model parsing (page images to a multimodal model) for layouts that defeat everything else. Escalate per-document-type, not corpus-wide — most corpora are mixed.
- Inspect parsed output on a real sample *before* building anything downstream. A retrieval eval can't distinguish "retrieval missed it" from "the parser destroyed it."
- Normalize to one internal format (markdown works) with source URI, timestamps, and ACLs as metadata on every chunk-to-be.
- **User-authored corpora (CMS / git) change the system's shape.** Git-maintained markdown is the best-case source: no parse risk, push webhooks as a free change feed, diffs for delta detection, PR review as an editorial quality gate. A CMS needs publish-state filtering (ingest published only — drafts in the index is its signature failure) and gives structured fields as clean chunk metadata. Either way, close the **content-gap loop**: route unanswerable-query reports ([generation-grounding](generation-grounding.md) refusals) back to content owners as authoring requests, and put the authors on the stakeholder map in [experience-adoption](experience-adoption.md) — they're users of the system too.

### Current picks

As of 2026-07:

- PDF parsing: PyMuPDF for digital-native PDFs; structure-aware parsers (marker, unstructured, or a commercial doc-parsing API) when tables/layout matter.
- OCR: cloud OCR (e.g., Textract) or a vision LLM reading page images for scanned docs — vision-model parsing increasingly beats classical OCR on messy layouts and is worth benchmarking first, but audit a sample either way.
- Sync: source-native webhooks/change feeds where they exist; content-hash diffing where they don't.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Silent parse garbage — mangled tables, OCR errors — gets indexed | Debugged as "retrieval is bad"; only visible by reading parsed output | Parse-quality audit on a sample per document type; keep raw originals for re-processing |
| Stale content after source changes | Users correct the system with fresher info | Index-lag metric in [observability](observability.md); freshness SLO matched to Option choice |
| Deleted/access-revoked docs persist in the index | Compliance incident, not a metric | Sync deletions and ACL changes, not just additions |
| Pipeline breaks quietly; index slowly rots | Discovered weeks later | Alert on ingestion volume anomalies, not just errors |
| Re-processing the whole corpus on every change | Cost and hours-long syncs | Delta processing keyed on content hashes |
| Content gaps never close — users keep asking what the corpus doesn't cover | Refusal rate stays flat while the corpus grows elsewhere | The content-gap loop: unanswered-query reports routed to content owners as part of their authoring workflow |
| Draft/unpublished content leaks into the index | Users cite content that was never approved | Publish-state filtering at the connector; editorial gate before ingestion |

## Interfaces

- **Upstream:** source systems (their APIs, auth, and rate limits are your constraints); freshness requirements from the intake ([design-questionnaire](../intake/design-questionnaire.md))
- **Downstream:** provides normalized, attributed documents to [chunking-strategy](chunking-strategy.md); ACL metadata consumed by [guardrails-safety](guardrails-safety.md)
- **Measured by:** parse-quality sample audits and index freshness lag in [evals](evals.md) / [observability](observability.md)
