# Design Intake Questionnaire

The front door for every new design. Work the stages **in order** — Stage 2 is locked until Stage 1 is answered, Stage 3 until Stage 2. The `/new-design` skill runs this same intake and will refuse to produce architecture past an unanswered gate.

A completed intake produces: a problem statement, success criteria with an eval sketch, a stakeholder map, and a set of answers that route directly to an archetype and its block decisions.

---

## Stage 1 — Problem framing 🔒 *the Rule Zero gate*

> People are eager to design because they think they understand the problem. Ask everyone to define it and they'll each answer differently. Nothing below this stage is meaningful until 1.4 and 1.5 have answers.

**1.1 The brief, verbatim.** Capture what was asked, as-is — no editing.
> ⚠ If it names a solution ("we need a RAG chatbot," "we need an agent"), flag it: a solution-shaped brief is a symptom until proven otherwise.

**1.2 The goal, separate from the brief.** What is the stakeholder actually trying to achieve? *("Can we align on the ultimate goal? I know it seems obvious — in my experience that's often deceiving.")* Pressure-test with the productive-doubt questions:
- What would success look like at the end of this?
- Who has the problem?
- What's causing this to be a problem *right now*?
- If we solved that, would the problem go away?

**1.3 Goal alignment check.** Would every stakeholder give the same answer to 1.2? If unsure, ask them each — divergence here is the most common source of wasted builds.

**1.4 The problem statement.** Converge on one sentence:
> **"How do we ______ so that ______?"**

**1.5 Success criteria + eval sketch.** For each criterion: what changes, for whom, and how you'd know — a metric, or a transcript-review judgment ([evals](../blocks/evals.md)). Include what *failure* would look like.

**Gate check before Stage 2:** □ problem ≠ brief examined □ goal aligned □ problem statement written □ success criteria measurable

---

## Stage 2 — People & adoption

> Adoption bends the architecture, so these come before any technical question.

| # | Question | Routes to |
|---|---|---|
| 2.1 | Who, specifically, has the problem? (roles, names) | Everything — this is who you design for |
| 2.2 | Stakeholder map: who's affected · who decides · who resists · who champions? Include content *producers* if users author the corpus | [experience-adoption](../blocks/experience-adoption.md) |
| 2.3 | How does this work happen **today**? (interview — don't assume) | [delivery-surface](../blocks/delivery-surface.md) opt 1–2; [ingestion](../blocks/ingestion-pipeline.md) sources |
| 2.4 | Trust starting point: what's the org's history with tools like this? | [experience-adoption](../blocks/experience-adoption.md) — starting rung (then go one lower) |
| 2.5 | Blast radius of a wrong answer or action — reversible? visible to whom? | Autonomy rung; [guardrails](../blocks/guardrails-safety.md) layers; [grounding](../blocks/generation-grounding.md) refusal tuning |
| 2.6 | What is allowed to interrupt whom? What's fine arriving async? | [experience-adoption](../blocks/experience-adoption.md) surfacing policy; [cost-latency](../blocks/cost-latency-models.md) sync/async |
| 2.7 | Is this replacing a workflow someone owns? Who loses something? | Adoption risk; where the champion must come from |
| 2.8 | **Name the users, in specifics** — who actually shows up? Names and name forms, languages and dialects, genders, access needs. Then: who is *not* in the room for 2.2, and who does this system act **on** rather than *for*? | The eval slices ([evals](../blocks/evals.md)); the doors in [indexing-retrieval](../blocks/indexing-retrieval.md) (names) · [query-processing](../blocks/query-processing.md) (language) · [generation-grounding](../blocks/generation-grounding.md) (gender, persona) · [guardrails](../blocks/guardrails-safety.md) (refusal disparity) |

> **2.8 is the anti-default question** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). Left blank, it doesn't stay blank — it fills with a white man, and every block downstream inherits him. "General public" and "internal staff" are not answers; they're the blank wearing a hat. If a population genuinely can't be named yet, write that down as a known limit rather than letting the default stand in for it.

---

## Stage 3 — Technical requirements

Walk through one real task from trigger to result. For a conventional application, establish the interface, permissions, source of truth and conflicting writes. For a fixed workflow, establish the stages, inputs, outputs and retry behavior. Use only the questions below that affect this feature; skip corpus and model questions for ordinary record handling.

| # | Question | Routes to |
|---|---|---|
| 3.1 | Data sources & formats — clean text/markdown? PDFs with layout? scans needing OCR? | [ingestion](../blocks/ingestion-pipeline.md) parse ladder |
| 3.2 | Who produces the content — third parties, or your own users (CMS / git)? | [ingestion](../blocks/ingestion-pipeline.md) editorial gates + content-gap loop |
| 3.3 | How does content change, and how stale is too stale? | [ingestion](../blocks/ingestion-pipeline.md) sync option |
| 3.4 | Corpus size — does it plausibly fit in context? | [indexing-retrieval](../blocks/indexing-retrieval.md) opt 1 exit ramp |
| 3.5 | What are queries/tasks actually asking — facts in documents, relationships across them, or multi-step work? | [indexing-retrieval](../blocks/indexing-retrieval.md) dial (incl. graph); archetype |
| 3.6 | Does the next step depend on the previous result, or are steps enumerable in advance? | **The archetype router** — [agent-orchestration](../blocks/agent-orchestration.md) |
| 3.7 | What actions would it take? For each: blast radius, reversibility, idempotency | [tool-design](../blocks/tool-design.md); [guardrails](../blocks/guardrails-safety.md) never-events |
| 3.8 | Is a human waiting? Latency budget end-to-end? | [cost-latency](../blocks/cost-latency-models.md); [delivery-surface](../blocks/delivery-surface.md) streaming |
| 3.9 | Cost budget per task/query — and what's a completed task worth? | [cost-latency](../blocks/cost-latency-models.md) |
| 3.10 | Access control, compliance, personal data? | [ingestion](../blocks/ingestion-pipeline.md) ACLs; [guardrails](../blocks/guardrails-safety.md); [memory](../blocks/memory-state.md) deletion story |
| 3.11 | What must persist across sessions — and is its source of truth elsewhere? | [memory-state](../blocks/memory-state.md) |
| 3.12 | Multiple users? | [memory-state](../blocks/memory-state.md) isolation; [guardrails](../blocks/guardrails-safety.md) |

---

## Routing: answers → archetype

Start at the **simplest rung that plausibly solves the root problem** — retrieval sophistication is a separate dial set inside the blocks, not a reason to move rungs.

| Signal from the intake | Archetype |
|---|---|
| User views or changes records under known rules | [Conventional application](../archetypes/conventional-application.md) |
| Code runs known processing stages, optionally including a model call | [Fixed workflow](../archetypes/fixed-workflow.md); use the retrieval routes below for corpus Q&A |
| Corpus fits in context (3.4), no actions (3.7) | **Just context** — no system to build |
| Q&A over a corpus; single retrieval pass plausible; flow enumerable (3.6 = no) | [pipeline-rag](../archetypes/pipeline-rag.md) |
| The next *search* depends on the last result (3.6 = yes, and the actions are searches) | [agentic-rag](../archetypes/agentic-rag.md) — only with the eval showing single-pass failing |
| Tasks with real actions (3.7), path varies per input (3.6 = yes) | [single-agent-tools](../archetypes/single-agent-tools.md) |
| Proven context overflow or true parallelism | [multi-agent-workflow](../archetypes/multi-agent-workflow.md) — the eval is the ticket |

Route distinct features separately when their tasks differ. Then open the archetype's block manifest and work every row, deviating from defaults only with a reason — that's the design doc.
