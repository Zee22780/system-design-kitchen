# Generation & Grounding

How the answer stays tied to retrieved sources: prompt assembly, citations, and refusal behavior. Owed by every RAG system — this is where retrieval quality becomes (or fails to become) answer quality.

## Purpose

Assembles retrieved content into the model's context and constrains the answer to it: grounded claims, verifiable citations, and honest "that's not in the corpus" refusals. The last line between good retrieval and a hallucinated answer — and the block where trust is most visibly won or lost ([experience-adoption](experience-adoption.md)).

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Cost of a confident wrong answer? | Annoying | Options 1–2 |
| | Costly, harmful, or regulated | Options 3–4, and the strictest refusal tuning |
| Do users need to verify answers themselves? | No | Option 1 |
| | Yes — adoption depends on checkability | Option 2+ (citations are legibility, not decoration) |
| Should the model use its own knowledge? | Corpus-only answers | Explicit grounding contract + refusal behavior |
| | Blend allowed | Require the answer to distinguish sourced from general knowledge |
| Does the answer refer to people the sources don't gender? | Yes | Grounding contract must cover it — no inferred pronouns, no occupational defaults |
| Has the system's persona been chosen, or inherited? | Inherited | Decide it deliberately; a default persona is still a persona |
| Query volume × answer stakes? | High stakes, affordable latency | Option 4 |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Grounded prompt** — retrieved chunks + instructions to answer from them | Low-stakes, internal, exploratory use | Zero beyond tokens | Trivial |
| 2 | **+ Citations** — every claim carries a source reference users can open | Users need to verify; trust is being earned | Prompt + UI work; citation-validity checking | Low |
| 3 | **+ Tuned refusal** — explicit contract for "not in the corpus," partial answers, and confidence | Wrong answers cost more than no answer | An eval set of unanswerable questions (as important as the answerable set) | Low–medium |
| 4 | **+ Post-generation verification** — a second pass checks claims against sources, validates citations | Regulated or high-stakes domains; option 3 evals still show leakage | One more model call per answer; latency | Medium |

- The failure this block exists to prevent: retrieval returns nothing useful and the model **answers anyway** from parametric knowledge. That default is fluent, confident, and wrong about your business.
- Refusal tuning is two-sided: too lax leaks hallucinations, too eager makes the system useless and kills adoption. Eval both directions.
- Option 4 is partly **scaffolding** — it compensates for models' imperfect instruction-grounding, so re-evaluate its cost as models improve; citation *display* (option 2) is not scaffolding, because humans needing to verify never goes away.
- **Ungrounded gender is ungrounded generation** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). If the sources don't state someone's gender, an inferred pronoun is a hallucinated claim about a real person — the same defect class this block already exists to prevent, and it should sit in the grounding contract beside the others. Watch for *he* as the unmarked default, occupational defaults (he/doctor, she/nurse), and schemas that force a binary or demand gender the system never needed.
- **The system's own persona is a design decision, not a byproduct.** The industry's inherited defaults are legible: authority personified male, servile assistants shipped female. Whatever voice this system has, choose it — and if it doesn't need a gendered persona, don't give it one. *(If the system generates or interprets imagery, the same applies to what it produces unprompted for "a doctor," "a CEO," and to performance across skin tone.)*

### Current picks

As of 2026-07:

- Structured citations (claim → chunk-id) validated in code before display — never trust unvalidated model-generated citation targets.
- Refusal contract in the system prompt with few-shot examples of good refusals and good partial answers.
- Option 4: a fast-model verification pass, only where stakes justified it in evals.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Answer from parametric knowledge contradicting the corpus | Confident answers that don't match sources; caught by faithfulness evals or users | Grounding contract; option 4 verification; refusal tuning |
| Hallucinated or wrong-target citations | Users open a citation and it doesn't support the claim — trust damage outlasts the bug | Validate citation targets in code; eval citation accuracy separately |
| Over-eager refusal | "I can't find that" on answerable questions; users stop asking | Unanswerable-set evals measure both false-refusal and false-answer rates |
| Retrieval noise degrades a right answer | Hedgy, bloated answers; quality drops as k rises | Fix upstream in [indexing-retrieval](indexing-retrieval.md); don't paper over with prompt work |
| Stale sources answered as current | Correct-at-index-time answers that are wrong today | Surface source dates in answers; freshness from [ingestion-pipeline](ingestion-pipeline.md) |
| Gender asserted where sources are silent | Misgendered colleagues and customers in generated text; usually reported by the person, not caught by faithfulness scoring | Put it in the grounding contract; add unstated-gender cases to the faithfulness set ([evals](evals.md)) |

## Interfaces

- **Upstream:** ranked chunks with source refs and parent context from [indexing-retrieval](indexing-retrieval.md) / [chunking-strategy](chunking-strategy.md)
- **Downstream:** citations and refusal behavior are the user-facing trust surface — designed with [experience-adoption](experience-adoption.md); output constraints enforced by [guardrails-safety](guardrails-safety.md)
- **Measured by:** faithfulness (claims supported by sources), citation accuracy, and the false-refusal/false-answer trade-off in [evals](evals.md)
