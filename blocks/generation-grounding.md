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
| Does the output route resources or render a judgment about a person? | Yes | Option 3 must carry **disconfirmation**, not only refusal — here the failure mode is over-trust, not hallucination |
| Can the user independently check the answer? | No, and they'll act on it anyway | Disconfirmation is the only thing standing between a confident answer and an unexamined one |
| Does the answer refer to people the sources don't gender? | Yes | Grounding contract must cover it — no inferred pronouns, no occupational defaults |
| Has the system's persona been chosen, or inherited? | Inherited | Decide it deliberately; a default persona is still a persona |
| Query volume × answer stakes? | High stakes, affordable latency | Option 4 |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Grounded prompt** — retrieved chunks + instructions to answer from them | Low-stakes, internal, exploratory use | Zero beyond tokens | Trivial |
| 2 | **+ Citations** — every claim carries a source reference users can open | Users need to verify; trust is being earned | Prompt + UI work; citation-validity checking | Low |
| 3 | **+ Tuned refusal and disconfirmation** — one contract covering the total case ("not in the corpus") and the partial case ("here is what argues against this answer") | Wrong answers cost more than no answer; or answers are confident, unverifiable, and acted on | Eval sets of unanswerable questions **and** thin-evidence-but-correct ones — both as important as the answerable set | Low–medium |
| 4 | **+ Post-generation verification** — a second pass checks claims against sources, validates citations | Regulated or high-stakes domains; option 3 evals still show leakage | One more model call per answer; latency | Medium |

- The failure this block exists to prevent: retrieval returns nothing useful and the model **answers anyway** from parametric knowledge. That default is fluent, confident, and wrong about your business.
- Refusal tuning is two-sided: too lax leaks hallucinations, too eager makes the system useless and kills adoption. Eval both directions.
- **Disconfirmation is a fourth mechanism, not a flavour of the other three.** Refusal says *I can't answer*; a citation says *here's my source*; a confidence score says *how sure*. Only disconfirmation says **what to go check** — it ships beside a confident answer and names the specific evidence that is absent or contrary. It is the mechanism for **over-trust**, which is a different failure from hallucination and is not caught by faithfulness scoring: the answer can be fully supported and still be one the user should not have leaned on this hard.
- **The bar is specificity, and it is the whole thing.** *"She said 'this sounds amazing' three times but never named a timeline, never raised budget, and the next step was hers to schedule"* is disconfirmation. *"This assessment may not be fully accurate; use your own judgment"* is **ritual hedging** — and it is worse than silence, because it spends attention on every single output and pays out on none, training the user to skip the last line permanently. The working test: **could a reader do something different because of this sentence?**
- **Disconfirmation costs attention, so it is surfaced proportionally** ([experience-adoption](experience-adoption.md), calm technology). Not every answer earns a caveat. Surface it when it would change what the person does — an attention budget applies to doubt exactly as it applies to notifications.
- **The silence is what makes the flag credible — this is a trust mechanism, not a humility gesture.** A system that qualifies every answer has taught its users that qualifications carry no information, and they route around it; that is a *loss* of trust, dressed as candour. A system that stays quiet when the evidence is solid and speaks up when it isn't makes its confident answers more believable, not less. Where the block's decision criteria don't route you here, **don't** add disconfirmation — an unearned caveat is worse than none.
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
| Confident, correct, and over-trusted — the support was thin and nobody said so | Nothing, until a decision made on a weakly-supported answer goes wrong; faithfulness scoring stays green throughout | Disconfirmation in the grounding contract; thin-evidence-but-correct cases in [evals](evals.md) |
| Disconfirmation decays into ritual hedging | Every output carries the same generic caveat; users report skipping it — or stop mentioning it at all | Score **specificity rate**: what fraction of caveats name a checkable absence vs. boilerplate. A rising generic rate is the decay signal |
| Retrieval noise degrades a right answer | Hedgy, bloated answers; quality drops as k rises | Fix upstream in [indexing-retrieval](indexing-retrieval.md); don't paper over with prompt work |
| Stale sources answered as current | Correct-at-index-time answers that are wrong today | Surface source dates in answers; freshness from [ingestion-pipeline](ingestion-pipeline.md) |
| Gender asserted where sources are silent | Misgendered colleagues and customers in generated text; usually reported by the person, not caught by faithfulness scoring | Put it in the grounding contract; add unstated-gender cases to the faithfulness set ([evals](evals.md)) |

## Interfaces

- **Upstream:** ranked chunks with source refs and parent context from [indexing-retrieval](indexing-retrieval.md) / [chunking-strategy](chunking-strategy.md)
- **Downstream:** citations and refusal behavior are the user-facing trust surface — designed with [experience-adoption](experience-adoption.md); output constraints enforced by [guardrails-safety](guardrails-safety.md)
- **Measured by:** faithfulness (claims supported by sources), citation accuracy, the false-refusal/false-answer trade-off, and — where option 3 carries disconfirmation — its specificity rate and whether it fires on the thin-evidence cases, all in [evals](evals.md)
