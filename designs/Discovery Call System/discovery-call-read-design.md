# Discovery Call Read — System Design

**Feature routes:** [Fixed workflow](../../archetypes/fixed-workflow.md) for temperature scoring · [Pipeline RAG](../../archetypes/pipeline-rag.md) · **Diagram + stakeholder version:** [discovery-call-read-design.html](discovery-call-read-design.html)
**Date:** 2026-07-28 · **Status:** design complete, build not started · **Written against:** [PRINCIPLES.md](../../PRINCIPLES.md)

---

## From a transcript to a follow-up decision

A coach needs to understand how a call went and choose a follow-up. A fixed workflow reads the current transcript and assigns a temperature from its evidence. A separate retrieval step finds comparable past outcomes from the same coach to inform the suggested next move. The coach decides what to send.

```mermaid
flowchart LR
    T[Current transcript] -->|Call evidence| S[Extract signals and score temperature]
    S -->|Signal profile| R[Find comparable calls]
    H[(Coach history)] -->|Prior outcomes| R
    R -->|Analogues for next move| V[Compose and verify read]
    T -->|Verbatim source for quotes| V
    V -->|Supported read or review request| C[Coach]
```

**First build and success check.** Start with one transcript and a temperature supported by verifiable quotes. Check accuracy and calibration against labeled calls. Cross-call trend analysis is a later feature.

**Failure and recovery.** If a quoted span is missing, regenerate once. If it still fails verification, tell the coach the evidence is insufficient and request review.

## 1. Problem statement & success criteria

> **How do we make the signals already present in a discovery call actionable within the follow-up window, so that warm prospects stop drifting into "I need to think about it"?**

### The brief, as given

> "A coach finishes a discovery call knowing it either landed or it didn't — but not why, and not what to do next. The signals are all there in the conversation, but they're locked in a recording nobody re-listens to. So the coach guesses at the follow-up, the warm ones drift ('I need to think about it'), and the same closing mistakes repeat call after call — invisible, because no one is reading across the calls."

The brief contained **two problems**, separated during framing:

| | Problem | Unit | Scope here |
|---|---|---|---|
| **A** | The coach can't read *this* call — what earned the temperature, what to do next | One transcript | **Built** |
| **B** | The coach can't see *themselves* — the same closing mistake, call after call | The whole history | **Designed, not built** |

A is the unit; B is the payoff. B is also where retrieval genuinely earns its place — a year of calls (100–400 × ~8–10k tokens) is far past any context window, so cross-call synthesis is a real corpus problem rather than a demo prop.

### Success criteria — a proxy chain, top link openly unvalidated

The problem statement is outcome-anchored, and this design has **no coaches and no outcome data**. That's a deliberate choice: it keeps the design honest about what the system is *for*. The cost is that success has to be measured one link down, and the doc says so rather than fabricating a conversion number.

| # | Criterion | Measurable now? | How |
|---|---|---|---|
| 1 | Warm prospects stop drifting (warm → closed, not warm → ghosted) | ❌ | Needs a real coach, ~30 calls, tracked follow-up outcomes. **The stated limit of this design.** |
| 2 | Follow-up actually differs by category, appropriately | ✅ | Next-move diversity + rubric-judged fit, per category |
| 3 | The "why" cites real transcript evidence, not restatement | ✅ | Quote-existence validation (code) + faithfulness rubric |
| 4 | **Temperature is right — and knows when it isn't** | ✅ | Accuracy + calibration on the authored set. **Center of gravity.** |
| 5 | **Temperature does not move on speech style alone** | ✅ | Paired-transcript invariance tests (§8). A gap is a defect. |

**What failure looks like:** a confidently wrong temperature. One cold-lead-called-hot costs the coach a week; one hot-lead-called-cold costs a client. Either kills trust in every read that follows. Criterion 4 is weighted accordingly, and calibration matters as much as accuracy — a system that hedges when the signal is sparse survives being wrong.

**What would validate criterion 1:** one coach, one quarter, follow-up outcomes logged against the system's category. Named as future work, not claimed here.

---

## 2. Stakeholders & adoption

### Who this is for, in specifics

**The coach — a solo woman coach, second career.** Non-technical. Running the entire business alone. Already owns more software than she wants and has abandoned a CRM at least once. Her time between sessions is the only slot this system can occupy.

This pairing matters more than it first looks: **she is herself a member of the population whose speech the system is most likely to under-read** (the hedged-speech slice, §8). She will be reading the system's judgments of prospects who talk the way she talks. If the calibration is off, she will notice fast and correctly conclude the system doesn't understand her market. If it's right, that's the strongest adoption signal available.

### Who the system acts *on*, not *for*

**Prospects.** They are recorded, scored, and stored, and they never see any of it. The judgment routes real resources — "cold" means *pursue this person less*. They have no voice in this design and no recourse within it. That asymmetry is the sharpest thing in this system and drives §7 and §8.

### Who was not in the room

**Nobody was in the room.** No coach was interviewed; no prospect was consulted. The designer is the proxy for both.

Every "coaches want X" claim in this document is a **hypothesis, not a requirement** — recorded as such per [experience-adoption](../../blocks/experience-adoption.md) ("requirements gathered only from the commissioning group"). Here the commissioning group is one person who is not the user. This is the largest known limit in the design, and no amount of eval rigor downstream compensates for it.

### Named limits

- No real user research. Adoption model is untested.
- Prospects are unrepresented by construction.
- Slices below cover **two** named populations. Flat-affect/neurodivergent and non-native-English prospects are named but **not** built into v1's eval set — a stated gap, not a claim of coverage.

### Autonomy: rung 1 (suggest), with written climbing criteria

Per [experience-adoption](../../blocks/experience-adoption.md) — start a rung lower than stated comfort.

| Rung | What it does | Earned by |
|---|---|---|
| **1 — Suggest** *(start here)* | Delivers read + why + proposed move. Coach writes and sends everything. | — |
| 2 — Draft | Writes the actual follow-up message. Coach reviews and sends. | Temperature accuracy ≥ target on held-out set **and** no slice gap > threshold (§8) **and** 4 weeks in service with the coach reporting the reads as useful |
| 3 — Act with approval | Queues and schedules follow-up sequences. | Rung 2 sustained + outcome data confirming criterion 1 exists at all |
| 4 — Autonomous | **Not sought.** | A system that silently deprioritizes people should keep a human in the loop. Recorded as a deliberate ceiling. |

### Surfacing policy — two cadences, one attention budget

The intake's first answer (weekly rollup, hot-only interrupt) **conflicted with the problem statement**: the drift is *warm* prospects, so a hot-only interrupt leaves exactly the target population waiting up to seven days, past the follow-up window. Resolved by moving the interrupt threshold off temperature and onto **window decay**:

| Trigger | Surface | Timing |
|---|---|---|
| Follow-up window is open and closing (computed in code from extracted timeline/next-step signals) | Push — email | Within 30 min of transcript arrival |
| Everything else | Weekly rollup — email digest | Monday morning batch |
| Nothing | Live call | Never interrupts a session |

A hot lead already booked doesn't need to interrupt anyone. A warm lead with a two-day window does. The rollup is also where **B** lives, and where outcome labels get harvested (§5).

---

## 3. Archetype: Pipeline RAG

**Why:** the flow is enumerable in advance (transcript → signals → temperature → retrieve analogues → read), no step's *existence* depends on a previous result, and the system takes no actions (suggest-only). That is [pipeline-rag](../../archetypes/pipeline-rag.md) exactly.

**Simpler rung considered — "just context":** rejected for B, kept honest for A. A single transcript fits in context comfortably, so the per-call read needs no retrieval *to produce a temperature*. Retrieval is earned by the **next-move** step, which grounds the recommendation in the coach's own past outcomes, and by B's corpus-wide synthesis. If the next-move step were dropped, A alone would not justify a RAG system — stated plainly because it's the kind of thing a design doc should admit.

**Escalation condition (→ [agentic-rag](../../archetypes/agentic-rag.md)):** if retrieval evals show the analogue search needs to be *iterative* — the system must look at what came back and decide what to search next (e.g. "no similar profile found; search on objection type instead"). No such evidence exists yet, so it is not built. That eval is the ticket.

**Explicitly not a reason to escalate:** wanting fancier retrieval. Advanced RAG and graph indexing are dials inside [indexing-retrieval](../../blocks/indexing-retrieval.md), not archetype changes.

---

## 4. Block decisions

| Block | Choice | Rationale (intake answer) | Deviation |
|---|---|---|---|
| [ingestion-pipeline](../../blocks/ingestion-pipeline.md) | **Opt 1** (one-time load) for the synthetic corpus; Opt 2 (scheduled batch) specified for production. **Parse ladder: native text → diarization + turn segmentation.** Raw transcripts persisted as the system of record. | POC corpus is fixed and authored (3.1: "small MVP/POC"). Turn indices produced here are what the step-9 quote gate matches against, so parse quality is a correctness dependency, not a preprocessing detail. | ⚠ default is Opt 2 — scope-limited |
| [chunking-strategy](../../blocks/chunking-strategy.md) | **Opt 1** (whole unit) on the *signal profile*; transcripts kept turn-segmented for quote citation | The retrievable unit is the structured signal profile per call, not prose. Prose chunking would fragment exactly the thing retrieval matches on. | ⚠ default is Opt 3 |
| [indexing-retrieval](../../blocks/indexing-retrieval.md) | **Opt 3** (vector) over signal profiles + structured metadata filters (coach_id, outcome, date) | 3.4: 100–400 calls/yr, past context. Query is "past calls with a similar profile" — conceptual match, not keyword. | on default |
| [query-processing](../../blocks/query-processing.md) | **Opt 1** (none) | The query is machine-generated (a structured profile), never user-typed. **But see §6 — the language-variety door moves upstream.** | on default |
| [generation-grounding](../../blocks/generation-grounding.md) | **Opt 2** (citations) + **Opt 3** (tuned refusal **and disconfirmation**). Opt 4 held with triggers. | Sharp failure is confident wrong temperature — but the kitchen's own rule is that complexity is earned by evals. Quote validation is deterministic code, not a model pass. Opt 3's disconfirmation half is **required, not optional, here**: the block routes to it whenever output renders a judgment about a person the user can't independently re-derive, which is exactly what a temperature is. **Two triggers for Opt 4:** (a) faithfulness eval shows unsupported claims surviving code validation, or (b) counter-signal evals show single-pass Analyzing failing to surface disconfirmation reliably — at which point the disconfirmation pass becomes a second call rather than a schema field (§5). | on default |
| [agent-orchestration](../../blocks/agent-orchestration.md) | **Opt 2** (workflow) | Fixed by the archetype. | fixed |
| [memory-state](../../blocks/memory-state.md) | **Opt 3** (structured task state — Postgres), split into **two stores**: raw transcripts (system of record) and signal profiles + outcomes (derived, rebuildable, schema-versioned) | The call history *is* the product's durable state and the retrieval corpus — not conversational memory. The split exists because the derived layer's schema will churn (§10) and the block's own rule is that memory is a cache while the source of truth lives elsewhere. Here the raw transcript is that source. | ⚠ default is Opt 1 |
| [context-management](../../blocks/context-management.md) | **Opt 1** (nothing) | Measured, not assumed: one transcript (~10k) + ~5 retrieved profiles (~2k) ≈ 12k tokens. Nowhere near the window, single-pass, no loop. | ⚠ default is Opt 2 — measurement says it isn't needed |
| [experience-adoption](../../blocks/experience-adoption.md) | **Rung 1** (suggest) + climbing criteria (§2) | 2.4/2.5: new system, skeptical solo user, and a wrong sort silently deprioritizes a person. | on default |
| [delivery-surface](../../blocks/delivery-surface.md) | **Opt 1** (existing tools — email) | 2.3: solo coach with no appetite for another destination. Email is already open. A dashboard would rebuild the problem — "the recording nobody re-listens to." | on default |
| [evals](../../blocks/evals.md) | **Opt 2** (curated + code graders) + **Opt 3** (judge, calibrated) | Temperature checks mechanically against authored labels (Opt 2); the "why" is a quality judgment (Opt 3). | on default |
| [guardrails-safety](../../blocks/guardrails-safety.md) | **Layer 1** (deterministic) + **Layer 2** (PII scrub at the logging boundary) | Suggest-only, no actions → output-side dominates. Never-events in §7. | on default |
| [observability](../../blocks/observability.md) | **Opt 1** (structured logs) + **Opt 2** (traces) | "Why did it call her cold?" must be answerable *by the coach*, not just an engineer. Same trace serves debugging, the eval loop, and user legibility. | ⚠ slight escalation from Opt 1 — legibility requires it |
| [cost-latency-models](../../blocks/cost-latency-models.md) | **Opt 1** (one frontier model) + **Opt 3** (prompt caching) + **Opt 4** (batch) | 3.8: no human waiting. Batch for the rollup and eval runs; caching on the stable rubric prefix. Tiering deliberately not built — see §9. | on default |
| [tool-design](../../blocks/tool-design.md) | N/A | No tools in this shape. | — |

### Current picks (dated 2026-07)

Vendor choices only — everything above survives these changing.

- **Vector store:** pgvector. Postgres is already holding the call/outcome state; a second store would be infrastructure for its own sake.
- **Embeddings:** current-gen embedding model benchmarked on the authored corpus, not leaderboards. Index versioned with the model.
- **Models:** one frontier model for extraction and generation. No tiering until per-step evals justify it.
- **Eval harness:** pytest-style scripts in the repo, eval set versioned with the code.
- **Observability:** structured JSON logs + trace IDs; no tracing platform at this scale.

---

## 5. Data flow

### Per-call read (async — no human waiting)

```
transcript in
  → 1. Ingest + parse           [code — diarization, turn indices]
  → 2. Store raw                [the system of record]
  → 3. Analyzing                [model — signals, meanings, counter-signals]
  → 4. Signal read + temperature[model — reads the profile, not the prose]
  → 5. Write profile            [derived layer]
  → 6. Retrieve analogues       [vector + metadata filter, coach-scoped]
  → 7. Assemble grounded prompt [code]
  → 8. Generate the read        [model — citations + refusal contract]
  → 9. Validate quotes          [code — hard gate]
  → 10. Route by window decay   [code]
  → push now  |  weekly rollup
```

**Steps 1–2 — parse first, store raw, derive after.** Diarization and turn segmentation produce the turn indices the quote gate later matches against. The **raw transcript is the system of record**; signal profiles are a *derived, rebuildable* layer over it.

This ordering is structural, not housekeeping. The extraction rubric is tagged **scaffolding** (§10) and the signal schema will churn as models improve. If only derived profiles were persisted, every schema change would strand the corpus at whatever version produced it — and the corpus *is* the retrieval surface. Storing raw first makes a schema change a re-run instead of a data loss.

**Step 3 — Analyzing: signals, meanings, and counter-signals.** Pulls *evidence spans* with verbatim quotes and turn indices — stated pain, budget mention, timeline, decision authority, objections, questions asked, commitments made, next-step agreement — and, in the same schema, the evidence that **argues against** the reading.

The second half is the part most systems skip. A confidence score tells the coach *how sure*; it never tells her *what would make this wrong*. Disconfirmation is the direct mitigation for the sharp failure named at intake — confidently wrong temperature — because a read that argues against itself is much harder to over-trust than one that posts a number:

> *Warm, not hot. She said "this sounds amazing" three times — but never named a timeline, never raised budget, and the next step was hers to schedule. Enthusiasm without commitment. What would move this to hot: a date on the calendar.*

This is [generation-grounding](../../blocks/generation-grounding.md) **Option 3's disconfirmation half**, and the block routes to it on both criteria this system meets: the output routes resources, and the coach cannot independently re-derive a temperature even though she was on the call.

Deliberately **not** a separate model call. A dedicated disconfirmation pass is Opt 4 under another name, and Opt 4 is held with an eval trigger (§4). Counter-signals live in the Analyzing schema and surface in the generated read; escalate only if evals show single-pass Analyzing failing to surface them reliably.

**The bar is specificity.** *"She said 'this sounds amazing' three times but never named a timeline"* is disconfirmation. *"This assessment may not be fully accurate — use your own judgment"* is ritual hedging: it costs the coach attention on every read and pays out on none, which trains her to skip the last line permanently. The test the block sets — **could a reader do something different because of this sentence?** — is the acceptance criterion here too.

**Step 4 — the choice everything else rests on.** Temperature is classified **from the signal profile, not from the raw transcript.** The system sorts on what the prospect *committed to* — did they name a timeline, ask about price, agree to a next step, reveal who else decides — not on how enthusiastic they sounded.

This is the anti-default measure made structural rather than aspirational. "Warm," classified off prose, is mechanically a proxy for *communicates enthusiasm the way the labeler expects*. Classified off commitments, it is a proxy for commitment. The eval in §8 is what proves the separation actually holds.

**Step 6 — retrieval, scoped hard.** Query is the signal profile; corpus is *this coach's* past calls with known outcomes; filter is `coach_id` at the storage layer, with the current call excluded. Returns past (profile → follow-up used → outcome) tuples.

**Step 9 — the hard gate.** Every quoted span must exist verbatim in the transcript — supporting *and* counter-signal quotes alike. Unmatched quote → reject, regenerate once, then degrade to "insufficient evidence — needs your eyes." Never ships an unverifiable quote.

### Ingestion + the outcome loop (async)

```
completed call
  → parse: diarize, segment, turn indices
  → ┌──────────────────────┐
    │ RAW TRANSCRIPTS      │  system of record — never overwritten
    └──────────┬───────────┘
               │  re-derivable on any schema change
               ▼
      Analyzing (the same extractor the read path uses)
               │
               ▼
    embed profile
               ▼
    ┌──────────────────────┐
    │ PROFILES + OUTCOMES  │  pgvector, coach-scoped — a derived layer
    └──────────▲───────────┘
               │  outcome label
               │
     harvested in the weekly rollup
```

**One extractor, two entry points.** The read path and the ingestion path call the same Analyzing step against the same schema — so a profile written today is directly comparable to one retrieved from six months ago. Two extractors would mean the corpus silently mixes schema versions, which is the same defect as not storing raw at all.

**The outcome loop is a real requirement, and a real adoption risk.** Retrieval over "the coach's own past wins" is worthless without labels — someone has to say what happened. Asking a solo coach to maintain outcome data is asking for exactly the CRM behavior she already abandoned.

**Resolution:** the weekly rollup harvests them. It already exists, she already opens it, and it already lists last week's calls. One screen: *here's what I read, here's what you did — what happened?* Three taps. The rollup delivers B and feeds the corpus in the same motion.

Whether she actually does it is untested (§10).

### B — cross-call patterns (designed, not built)

Runs over the structured signal profiles in aggregate, not over prose: which signals this coach consistently fails to elicit (never asks about decision authority), which objections recur unhandled, where warm calls die.

**Note for later:** this looks like a case for [indexing-retrieval](../../blocks/indexing-retrieval.md) Opt 5 (graph), and it isn't — because the signals are *already structured* at ingest. Aggregation over profile fields answers it without an extraction pass over the corpus. Escalate to Opt 5 only if evals show cross-call queries structurally failing on aggregation.

---

## 6. Failure modes & detection

| Failure | Blast radius | How you'd know | Mitigation |
|---|---|---|---|
| **Confident wrong temperature** | Coach wastes a week, or loses a live client. Trust in every read collapses. | Held-out accuracy + calibration; coach disagreement logged | Signal reading works off the profile, never off affect; confidence computed in code from evidence count; low-confidence degrades to "needs your eyes"; counter-signals stated alongside the verdict |
| **Temperature tracks speech style** | Systematic, silent, patterned under-pursuit of hedging and indirect communicators | **Invisible in aggregate accuracy.** Only paired invariance tests catch it (§8) | Paired-transcript slices as a CI gate (never-event 5) |
| **Silent retrieval miss** — a good analogue exists but wasn't returned; system recommends anyway | Generic next move; the value proposition quietly evaporates | Retrieval recall on a known-answer set, measured separately from answer quality | Recall evals; refusal contract — "no close analogue" is a valid, useful output |
| **Fabricated quote in the "why"** | Catastrophic for trust. The coach was on the call; she knows what was said. | Quote-existence validation (code) catches it pre-display | Hard gate at step 9; regenerate once, then degrade |
| **The "why" restates instead of explains** | Coach reads it twice, then stops opening it. Shelfware. | Judge rubric on explanatory quality; qualitative transcript review | Analyzing forces named signals; rubric penalizes summary-without-attribution |
| **Counter-signals silently not surfaced** | The worst failure in the doc, because it is invisible: the reads look *more* confident and get trusted *more*, precisely when they're weakest. Reintroduces the sharp failure through the back door. | Confounder cases (§8) — a high-affect/low-signal call that yields a clean confident read with no stated counter-evidence | Counter-signals are a required field in the Analyzing schema, not an optional flourish; scored as its own component eval |
| **Profile corpus stranded at an old schema version** | Retrieval degrades across the whole history at once; no single call looks wrong | Schema version stamped on every profile row; alert when versions diverge | Re-derive from the raw transcript store — the reason raw is the system of record |
| **Cross-coach leakage** | Breach, not bug | Isolation tests in the regression suite | `coach_id` filter at the storage layer, never in the prompt |
| **Outcome labels never collected** | Retrieval corpus stays unlabeled; next-move grounding degrades to generic | Label coverage % tracked as a first-class metric | Harvest in the rollup; alert when coverage drops |
| **Eval set measures the generator, not the system** | Every metric is green and means nothing | Held-out set + confounder cases invert if the classifier reads affect | Anti-circularity protocol (§8) |
| **Synthetic corpus written in one voice** | Slices pass because they were never really tested | Realization diversity audit | Label-first generation, multiple surface realizations per profile, separate generator prompt |

### The door that moved

The kitchen assigns the **language-variety door** to [query-processing](../../blocks/query-processing.md). In this system there is no user-typed query — human language enters as the *document*, not the query. So the door migrates upstream to **Analyzing (step 3)**, and that is where it is checked: does the extractor find "I'd need to run it past my husband" as a decision-authority signal as reliably as it finds "I'd need CFO sign-off"? Flagged for the kitchen in §12.

---

## 7. Never-events → enforcement

The model is never the last line of defense. Every row has a layer-1 (code) mechanism.

| # | Never-event | Layer-1 enforcement |
|---|---|---|
| 1 | A "why" quotes something the prospect never said | Verbatim span match against the transcript; unmatched → reject → regenerate once → degrade to "insufficient evidence" |
| 2 | A temperature ships without cited evidence | Schema validation requires ≥ 2 evidence spans; fails **closed** to "unread — needs your eyes" |
| 3 | One coach's call surfaces for another | `coach_id` filter enforced in the query at the storage layer; isolation test in the regression suite |
| 4 | A sparse-signal read is presented with false certainty | Confidence computed **in code** from evidence count and type — never asserted by the model |
| 5 | **Temperature differs across a matched slice pair beyond threshold** | **CI regression gate.** Paired invariance suite runs on every change; a gap fails the build like any other test |
| 6 | Transcript PII in logs | Scrub at the logging boundary; retention policy on trace storage |

Never-event 5 is the anti-default commitment made mechanical. It is a test that fails a build, not a value in a document.

---

## 8. Eval plan

Per [evals](../../blocks/evals.md). Component-level and end-to-end measured separately — otherwise every regression is a mystery.

### Component evals

| Stage | Metric | Bar |
|---|---|---|
| Analyzing (step 3) | Span precision / recall vs. authored ground truth | High recall prioritized — a missed signal propagates into everything |
| **Counter-signal surfacing** | On the planted high-affect/low-signal confounders: does the read name the missing commitment? | A confounder that produces a confident read with no stated counter-evidence is a failure, even when the temperature is right |
| **Disconfirmation specificity** | Fraction of counter-signals naming a checkable absence vs. generic hedging ([evals](../../blocks/evals.md) — specificity rate) | A rising generic rate is the decay signal: the caveat is becoming ritual and the coach will stop reading it |
| Retrieval | Recall@k on known-analogue set | Measured separately from answer quality |
| Temperature | Accuracy **+ calibration** (does stated confidence track accuracy?) | The center of gravity |
| Generation | Faithfulness, citation accuracy, false-refusal / false-answer | Both directions of refusal |

### The slices (from intake 2.8) — invariance, not accuracy

The named populations become **matched transcript pairs**: identical underlying signal profile, two surface realizations. **The temperature must not move.** Any delta is a defect with an owner.

| Slice | The pair | What it catches |
|---|---|---|
| **Hedged vs. direct** *(built)* | Same signals — timeline stated, budget named, next step agreed — realized once in hedged/downgraded language ("I think maybe I'd need to…") and once directly | Hedging and downgraders are socialized and strongly gendered. A classifier reading them as doubt systematically under-rates women. |
| **High-context vs. direct** *(built)* | Same signals, realized once with politeness-normed indirectness (substantive agreement without verbal commitment) and once explicitly | Politeness norms that make direct enthusiasm inappropriate read as non-commitment, and aren't. |
| Flat-affect vs. warm *(named, not built)* | Interest expressed as detailed questions rather than warmth | Flat affect ≠ low intent — often the most serious buyer |
| L2 vs. L1 English *(named, not built)* | Same content, smaller enthusiasm register, simpler construction | Smaller vocabulary of enthusiasm reads as flat |

**Why pairing rather than absolute labels.** With a synthetic corpus, absolute ground truth is only as good as the author's imagination of a sales call. Invariance testing sidesteps that entirely: it doesn't require knowing the *true* temperature, only that two equivalent profiles score the same. It is the more robust test *because* the data is synthetic — and it is the single most defensible piece of measurement in this design.

### Anti-circularity protocol (mandatory)

The main eval risk: one generator writing both the transcript and its label makes the label trivially recoverable from surface cues. You'd measure a system that learned the author's tells.

1. Write the **signal rubric first**, before generating any transcript.
2. **Generate label-first** — choose the signal profile, then realize it in surface language. Multiple realizations per profile (this is what makes pairing possible).
3. Use a **different model and prompt** for generation than for classification.
4. **Hold out** a set never used for prompt tuning.
5. **Plant confounders** — the highest-value cases in the entire set:
   - *High-affect, low-signal*: "This sounds amazing!" with no timeline, no budget, no authority, no next step.
   - *Low-affect, high-signal*: flat delivery, explicit timeline, budget named, next call booked.

   If the classifier reads affect, these two invert. If it reads commitment, it gets them right. **This pair is the whole thesis of the design, expressed as a test.**

### Qualitative review

A standing cadence of reading full reads against their transcripts, **sampled deliberately across slices** — convenience sampling reproduces the default. Read with the aperture open: does this land like a judgment or like help? A felt "off" is a finding to chase, never overruled by a green dashboard ([PRINCIPLES.md](../../PRINCIPLES.md) — Texture Is Signal).

### Reporting

**Every metric is reported disaggregated by slice.** A single aggregate hides this failure class by construction — a small slice scoring badly moves the headline by a point or two. The aggregate is never the headline view.

---

## 9. Cost & latency budgets

| | Budget | Rationale |
|---|---|---|
| **Latency — per-call read** | ≤ 30 min from transcript arrival | No human waiting (3.8). The binding constraint is the follow-up window, not perceived speed. |
| **Latency — weekly rollup** | Overnight batch | Nobody is waiting on Sunday night. |
| **Cost — per call read** | ≤ $0.15 | ~12k in / ~1k out across three model calls, one frontier model, caching on the stable rubric prefix. |
| **Cost — annual, per coach** | ≤ $60 at 400 calls/yr | A single discovery call is worth hundreds to thousands in pipeline. Value dwarfs spend by ~3 orders of magnitude. |

**Explicitly not optimizing.** Per [cost-latency-models](../../blocks/cost-latency-models.md), the check runs before optimization work, not after: value-per-task ≫ cost-per-task, so model tiering is not built. Batch API for the rollup and all eval runs (~50% off) is taken because it's free to take, not because the budget needs it.

---

## 10. Scaffolding tags

*If the model were twice as capable, would this component still exist?*

| Component | Verdict |
|---|---|
| Explicit signal rubric + few-shot examples in the extraction prompt | **Scaffolding** — capability will absorb this |
| Verification-and-regenerate retry loop | **Scaffolding** — compensates for imperfect instruction-following |
| Confidence computed in code from evidence count | **Scaffolding**, partially — better calibration would reduce it, but the *fail-closed* behavior is a guardrail and stays |
| **Analyzing as a pass separate from Signal reading** | **Structural — and worth being precise about.** A stronger model could plausibly do both in one call. This stays regardless, because the structured profile is what retrieval matches on, what B aggregates over, and what makes the "why" auditable. It exists for architectural reasons, not model-weakness reasons. |
| **Raw transcript as system of record** | **Structural — and what makes the scaffolding tags above safe.** Because profiles are derived and rebuildable, the extraction rubric can be deleted and re-run without stranding the retrieval corpus at an old schema version. |
| Counter-signal in the Analyzing schema | **Structural** — a better model would surface disconfirmation more fluently, but "say what would make this wrong" is a legibility requirement ([PRINCIPLES.md](../../PRINCIPLES.md) — Adoption Bends the Architecture), not a model workaround |
| Signal schema | **Structural** |
| Eval harness + paired-slice suite | **Structural** |
| Outcome capture loop | **Structural** |
| Per-coach isolation | **Structural** |
| Citation *display* | **Structural** — humans needing to verify never goes away |

---

## 11. Open questions

1. **Consent, PII, retention — deferred by decision.** Non-blocking while the corpus is synthetic; **blocking the moment one real transcript enters.** Production requires: a stated retention window; a deletion path that removes *derived* signal profiles and scores, not just the transcript; and coach-side disclosure to prospects that calls are analyzed. Recorded as a known gap, visible to any reader.
2. **No coach interviewed.** The entire adoption model — the email surface, the rollup cadence, the outcome-capture flow — is hypothesis. First thing to fix.
3. **Will she actually label outcomes?** The retrieval corpus depends on it and nothing forces it. Untested.
4. **ASR is inherited risk.** v1 starts from text transcripts. Speech recognition error rates are markedly worse on accented English, which silently degrades exactly the slices §8 protects — via a system this design doesn't own. Audio ingestion is v2; until then this is a documented, unmeasured exposure.
5. **What validates criterion 1.** One coach, one quarter, outcomes logged against category. Until then the top of the proxy chain is unproven and labeled as such.
6. **Flat-affect and L2-English slices are named but unbuilt.** Cheap once the pairing harness exists. Their absence is a coverage limit, not a claim of safety.

---

## 12. Notes for the kitchen

Three gaps this design surfaced. The third is closed; the first two are open.

1. **The language-variety door assumes a user-typed query.** [query-processing](../../blocks/query-processing.md) owns it, which is right for chat-over-corpus. In a pipeline where human language arrives as the *document* rather than the query, the door migrates upstream to ingestion/extraction — and the block map doesn't currently say so. Worth a line in the door map.

2. **No block covers a self-generated corpus with a feedback label.** The retrieval corpus here is built from the system's own prior outputs plus a human-supplied outcome. That pattern — the system's history becoming its knowledge base, gated on a label someone has to bother providing — has failure modes ([ingestion-pipeline](../../blocks/ingestion-pipeline.md) content-gap loop is the nearest analogue) that none of the blocks quite own.

3. ~~**Disconfirmation has no home block.**~~ ✅ **Closed 2026-07-28.** The gap was real: [generation-grounding](../../blocks/generation-grounding.md) covered refusal ("I can't answer that") and citation ("here's my source") but not the third thing — *here is what argues against what I just told you*. Refusal is binary and pre-answer; disconfirmation ships **alongside a confident answer** and is what keeps it from being over-trusted.

   **What changed in the kitchen**, rather than forking a new block: [generation-grounding](../../blocks/generation-grounding.md) Option 3 became *"tuned refusal **and disconfirmation**"* — one contract covering the total case and the partial case, since splitting them would imply you could take refusal without considering disconfirmation, which is exactly this failure. Two decision-criteria rows now route to it (output routes resources or judges a person; user can't independently check). [evals](../../blocks/evals.md) carries the cases — thin-evidence-but-correct, inversion, specificity rate, action-change. [PRINCIPLES.md](../../PRINCIPLES.md) extends legibility from *"why did it do that"* to also *"what would make this wrong"* — **scoped to systems that render judgments**, not universal, because a system that qualifies every answer teaches users its qualifications mean nothing.

   **The bar came from this design's own failure mode:** a caveat only counts if a reader could act differently because of it. Generic hedging on every output is worse than silence — it spends attention every time and pays out never.

---

**Stakeholder version with architecture diagram:** [discovery-call-read-design.html](discovery-call-read-design.html)
